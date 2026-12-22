import * as THREE from "three";

/*
  موجة المحاكاة: كرة تتوسع من لابتوب علي (نصف قطرها R).
  كل نقطة في المشهد تعرف موقعها من الموجة:
    x < 0        لم تصلها بعد
    0 < x < 1    داخل الموجة: تظهر كخطوط سلكية
    x > 1        مرّت عليها: الشكل الجديد مبني
*/
export const ROLE = { stay: 0, enter: 1, leave: 2, hidden: 3, build: 4 };
export const FAR = 60;
export const wave = {
  uR: { value: 0 },
  uO: { value: new THREE.Vector3() },
  uBand: { value: 1.5 },
  uWire: { value: new THREE.Color("#2c3cff").convertLinearToSRGB() },
};

const VERT = `varying vec3 vWaveP;\n`;
const FRAG = `
varying vec3 vWaveP;
uniform float uR; uniform vec3 uO; uniform float uBand; uniform vec3 uWire; uniform float uRole;
float wHash(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float waveX(){
  float n = wHash(floor(vWaveP*16.)+7.);
  return (uR - distance(vWaveP,uO) - n*.4) / uBand;
}
`;

function patch(mat, role, kind) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, wave, { uRole: role });
    sh.vertexShader = VERT + sh.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvWaveP = (modelMatrix * vec4(transformed,1.)).xyz;");
    const cut =
      kind === "solid"
        ? `if((uRole<.5 && x>0. && x<1.) || (uRole>.5 && uRole<1.5 && x<1.) || (uRole>1.5 && uRole<2.5 && x>0.) || (uRole>2.5 && uRole<3.5) || (uRole>3.5 && x<1.)) discard;`
        : `if((uRole<3.5 && (x<0. || x>1.)) || (uRole>2.5 && uRole<3.5) || (uRole>3.5 && x>1.)) discard;`;
    const paint =
      kind === "solid"
        ? `float edge = smoothstep(1.35,1.,x)*step(1.,x); gl_FragColor.rgb = mix(gl_FragColor.rgb,uWire,edge*.85);`
        : `float a = uRole>3.5 ? .5 : .75; gl_FragColor = vec4(uWire, a);`;
    sh.fragmentShader =
      FRAG +
      sh.fragmentShader
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\nfloat x = waveX();\n${cut}`)
        .replace("#include <dithering_fragment>", `#include <dithering_fragment>\n${paint}`);
  };
  mat.customProgramCacheKey = () => `wave-${kind}`;
  mat.needsUpdate = true;
}

// يجهّز كل مجسّمات المجموعة للموجة ويضيف لكل واحد نسخة سلكية. يرجع دالة تنظيف
export function applyWave(root, role) {
  const added = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.wire) return;
    patch(o.material, role, "solid");
    const cutout = o.material.transparent && o.material.map;
    const mat = new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, depthWrite: false, toneMapped: false, map: cutout ? o.material.map : null, alphaTest: cutout ? 0.5 : 0 });
    patch(mat, role, "wire");
    const w = new THREE.Mesh(o.geometry, mat);
    w.userData.wire = true;
    w.raycast = () => null;
    added.push([o, w]);
  });
  added.forEach(([o, w]) => o.add(w));
  return {
    show: (v) => added.forEach(([, w]) => (w.visible = v)),
    clean: () =>
      added.forEach(([o, w]) => {
        o.remove(w);
        w.material.dispose();
      }),
  };
}
