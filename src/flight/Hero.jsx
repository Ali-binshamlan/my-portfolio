import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { fly, reduced } from "./journey";
import { softDot } from "./textures";

const URL = "/flight/ali.glb";
useGLTF.preload(URL);

const UP = new THREE.Vector3(0, 1, 0);
const PIVOT = 1.0; // يدور حول الحوض وليس القدمين
const TRAIL = 90;
const JETS = [-0.115, 0.115]; // فوهتا الدفع أسفل حقيبة الظهر
const JET_Y = 0.985;
const JET_Z = -0.236;

// علي: يجلس، يطفو، ويطير باتجاه حركته الفعلية
export default function Hero({ stage }) {
  const { scene, animations } = useGLTF(URL);
  const root = useRef();
  const { actions } = useAnimations(animations, root);
  const s = useMemo(
    () => ({ pos: new THREE.Vector3(), last: new THREE.Vector3(), vel: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), dir: new THREE.Vector3(), e: new THREE.Euler(), yaw: 0, pitch: 0, bank: 0, w: { sit: 1, float: 0, fly: 0 }, look: new THREE.Vector2(), world: null }),
    [],
  );
  const head = useMemo(() => scene.getObjectByName("head"), [scene]);

  useEffect(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      const m = o.material;
      if (m.map) m.map.anisotropy = 8;
      // زجاج الخوذة يعكس الإضاءة ولا يرمي ظلاً على الوجه
      if (m.name === "visor") {
        o.castShadow = o.receiveShadow = false;
        o.renderOrder = 2;
        m.depthWrite = false;
        m.envMapIntensity = 3;
      }
      if (m.name === "suit" || m.name === "shell") m.color.setScalar(0.8);
      if (m.name === "lamp") m.emissiveIntensity = 2.2;
      if (m.name === "eyes") m.envMapIntensity = 0.4;
    });
    for (const k of ["sit", "float", "fly"]) actions[k]?.reset().play().setEffectiveWeight(k === "sit" ? 1 : 0);
  }, [scene, actions]);

  const jets = useRef();
  const flame = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { k: { value: 0 }, t: { value: 0 }, tint: { value: new THREE.Color("#fff") } },
        vertexShader: "varying vec2 v; varying float f; void main(){ v=uv; vec3 n=normalize(normalMatrix*normal); vec4 m=modelViewMatrix*vec4(position,1.); f=abs(dot(n,normalize(-m.xyz))); gl_Position=projectionMatrix*m; }",
        fragmentShader: "varying vec2 v; varying float f; uniform float k,t; uniform vec3 tint; void main(){ float a=pow(v.y,1.6)*pow(f,1.5)*(.8+.2*sin(t*60.+v.y*18.)); gl_FragColor=vec4(mix(tint,vec3(1.),v.y*v.y),a*k); }",
      }),
    [],
  );
  const cone = useMemo(() => new THREE.ConeGeometry(0.05, 0.6, 20, 1, true).rotateX(Math.PI).translate(0, -0.3, 0), []);

  // أثر دخان خفيف خلف فوهتي الدفع
  const trail = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    g.setAttribute("life", new THREE.BufferAttribute(new Float32Array(TRAIL), 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { map: { value: softDot() }, tint: { value: new THREE.Color("#fff") }, scale: { value: 600 } },
      vertexShader: "attribute float life; varying float l; uniform float scale; void main(){ l=life; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=(.05+.2*life)*scale/-m.z; gl_Position=projectionMatrix*m; }",
      fragmentShader: "varying float l; uniform sampler2D map; uniform vec3 tint; void main(){ gl_FragColor=vec4(tint,texture2D(map,gl_PointCoord).a*l*l*.5); }",
    });
    return { g, m, i: 0, acc: 0 };
  }, []);

  useFrame(({ clock, pointer, size, gl }, dt) => {
    const d = Math.min(dt, 0.05);
    const [x, y, z, yaw] = stage.char;
    const t = clock.elapsedTime;
    const fresh = s.world !== stage.world || stage.jump;
    s.pos.set(x, y, z);
    if (fresh) s.last.copy(s.pos);
    s.dir.copy(s.pos).sub(s.last).divideScalar(Math.max(d, 1e-3));
    s.last.copy(s.pos);
    s.vel.lerp(s.dir, fresh ? 1 : 1 - Math.exp(-d * 6));
    s.world = stage.world;

    const speed = s.vel.length();
    const rise = speed > 0.01 ? s.vel.y / speed : 0;
    const seated = stage.world === "home" ? 1 - THREE.MathUtils.smoothstep(fly.p, 0.015, 0.1) : 0;
    const flat = Math.hypot(s.vel.x, s.vel.z);
    // الطيران للصعود والتقدّم، أما النزول العمودي فينزل فيه واقفاً
    const flying = THREE.MathUtils.smoothstep(Math.max(flat, s.vel.y), 0.7, 2.1) * THREE.MathUtils.smoothstep(rise, -0.92, -0.45) * (1 - seated);
    const goal = { sit: seated, fly: flying * (1 - seated), float: (1 - flying) * (1 - seated) };
    for (const k in goal) {
      s.w[k] = fresh ? goal[k] : THREE.MathUtils.damp(s.w[k], goal[k], 4.5, d);
      actions[k]?.setEffectiveWeight(Math.max(1e-4, s.w[k]));
    }

    // يلتفت لجهة الطيران ثم يميل للأمام: الصدر للأسفل والرأس للأمام، ولا يطير على ظهره
    const ahead = flying * THREE.MathUtils.smoothstep(flat / Math.max(speed, 0.01), 0.25, 0.7);
    let turn = Math.atan2(s.vel.x, s.vel.z) - yaw;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn)) * ahead;
    const pitch = Math.min(Math.atan2(flat, Math.max(0, s.vel.y)), 1.35) * 0.92 * flying;
    const idle = (1 - seated) * (1 - flying) * Math.sin(t * 0.5) * 0.08;
    let gap = yaw + turn + idle - s.yaw;
    gap = Math.atan2(Math.sin(gap), Math.cos(gap));
    const before = s.yaw;
    s.yaw += fresh ? gap : gap * (1 - Math.exp(-d * 4.5));
    s.pitch = fresh ? pitch : THREE.MathUtils.damp(s.pitch, pitch, 4, d);
    // يميل على جنبه مع اللفة مثل الطائرة
    const bank = fresh ? 0 : THREE.MathUtils.clamp(-((s.yaw - before) / d) * 0.3, -0.55, 0.55) * flying;
    s.bank = THREE.MathUtils.damp(s.bank, bank, 4, d);
    const g = root.current;
    // تأرجح انعدام الجاذبية وهو واقف في الهواء
    const drift = reduced ? 0 : (1 - s.w.sit) * (1 - s.w.fly);
    s.e.set(s.pitch + drift * (0.07 + Math.sin(t * 0.62) * 0.07), s.yaw, s.bank + drift * Math.sin(t * 0.47 + 1) * 0.1, "YXZ");
    g.quaternion.setFromEuler(s.e);
    s.up.copy(UP).applyQuaternion(g.quaternion);
    const bob = reduced ? 0 : (1 - seated) * (Math.sin(t * 1.15) * 0.07 + Math.sin(t * 0.7 + 1) * 0.03);
    g.position.copy(s.up).multiplyScalar(-PIVOT * (1 - seated)).add(s.pos);
    g.position.y += PIVOT * (1 - seated) + bob;

    // يلتفت للماوس
    s.look.x = THREE.MathUtils.damp(s.look.x, pointer.x, 3, d);
    s.look.y = THREE.MathUtils.damp(s.look.y, pointer.y, 3, d);
    if (head) {
      const k = (1 - s.w.fly) * 0.55;
      head.rotateY(THREE.MathUtils.clamp(s.look.x * k + seated * 0.38, -0.7, 0.7));
      head.rotateX(-s.look.y * k * 0.5 - seated * 0.16);
    }

    const P = trail.g.attributes.position;
    const L = trail.g.attributes.life;
    if (fresh) L.array.fill(0);
    for (let i = 0; i < TRAIL; i++) L.array[i] = Math.max(0, L.array[i] - d * 1.1);
    trail.acc += d;
    if (s.w.fly > 0.2 && trail.acc > 0.014) {
      trail.acc = 0;
      const i = (trail.i = (trail.i + 1) % TRAIL);
      const r = () => (Math.random() - 0.5) * 0.3;
      s.dir.set(JETS[i % 2] + r() * 0.3, JET_Y - 0.45 + r(), JET_Z + r() * 0.3).applyQuaternion(g.quaternion).add(g.position);
      P.setXYZ(i, s.dir.x, s.dir.y, s.dir.z);
      L.array[i] = s.w.fly;
    }
    P.needsUpdate = L.needsUpdate = true;
    const push = Math.max(s.w.fly, stage.world === "home" ? THREE.MathUtils.smoothstep(fly.p, 0.02, 0.08) * 0.7 : 0.18 * (1 - seated));
    flame.uniforms.k.value = THREE.MathUtils.damp(flame.uniforms.k.value, push, 6, d);
    flame.uniforms.t.value = reduced ? 0 : t;
    flame.uniforms.tint.value.copy(stage.rim);
    jets.current.scale.y = 0.25 + flame.uniforms.k.value * 0.95;
    trail.m.uniforms.scale.value = size.height * gl.getPixelRatio();
    trail.m.uniforms.tint.value.copy(stage.rim);
  });

  return (
    <>
      <group ref={root}>
        <primitive object={scene} />
        <group ref={jets} position={[0, JET_Y, JET_Z]}>
          {JETS.map((x) => (
            <mesh key={x} geometry={cone} material={flame} position={[x, 0, 0]} rotation={[0.12, 0, Math.sign(x) * 0.1]} frustumCulled={false} renderOrder={3} />
          ))}
        </group>
      </group>
      <points geometry={trail.g} material={trail.m} frustumCulled={false} />
    </>
  );
}
