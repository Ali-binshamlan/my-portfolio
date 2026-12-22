import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshReflectorMaterial, PerformanceMonitor, useProgress } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as THREE from "three";
import { advance, fly, LAST, ORDER, reduced, smear, stops, worldAt } from "./journey";
import { paths } from "./paths";
import { moods } from "./moods";
import { Contact, Exp, Home, Skills, Work } from "./worlds";
import { canvasTex, random, softDot } from "./textures";
import Hero from "./Hero";

const FOV = 42;
const sets = { home: Home, exp: Exp, work: Work, skills: Skills, contact: Contact };
const mobile = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

// قيم الإطار الحالي، يكتبها Director ويقرأها الباقي
const newStage = () => ({ world: "home", jump: true, char: [0, 0, 0, 0], cam: [0, 0, 0, 0, 0, 0], focus: [0, 0, 0, 3], g: 0, rim: new THREE.Color(), bg: new THREE.Color() });

function Director({ stage, lights, floor, groups }) {
  const { camera, scene, gl, size } = useThree();
  const c = useMemo(() => Object.fromEntries(ORDER.map((k) => [k, Object.fromEntries(["bg", "floor", "sky", "ground", "sun", "key", "rim"].map((n) => [n, new THREE.Color(moods[k][n])]))])), []);
  const v = useMemo(() => ({ at: new THREE.Vector3(), f: new THREE.Vector3(), o: new THREE.Vector3(), m: new THREE.Vector2(), right: new THREE.Vector3(), roll: 0 }), []);
  const fog = useMemo(() => new THREE.Fog("#000", 1, 50), []);
  useEffect(() => {
    scene.fog = fog;
    scene.background = stage.bg;
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.28;
    pm.dispose();
    return () => env.dispose();
  }, [scene, gl, fog, stage]);

  useFrame(({ pointer }, dt) => {
    const d = Math.min(dt, 0.05);
    const before = fly.p;
    advance(d);
    const w = worldAt(fly.p);
    stage.jump = w !== stage.world || Math.abs(fly.p - before) > 0.3;
    stage.world = w;
    stage.g = smear();
    const mood = moods[w];
    const col = c[w];
    for (const k of ORDER) if (groups.current[k]) groups.current[k].visible = k === w;

    const path = paths[w];
    path.char(fly.p, stage.char);
    path.cam(fly.p, stage.cam);
    path.focus(fly.p, stage.focus);

    // الكاميرا: على الشاشات الطولية تتمركز على علي وتبتعد حتى يظهر كاملاً
    const aspect = size.width / size.height;
    const tall = THREE.MathUtils.clamp((1.25 - aspect) / 0.45, 0, 1);
    const [fx, fy, fz, fw] = stage.focus;
    camera.position.fromArray(stage.cam);
    v.at.fromArray(stage.cam, 3);
    v.f.set(fx, fy, fz);
    if (tall > 0) {
      v.o.copy(camera.position).sub(v.at);
      const need = (fw * 0.56) / (Math.tan((FOV * Math.PI) / 360) * aspect);
      v.o.setLength(THREE.MathUtils.lerp(v.o.length(), need, tall));
      v.at.lerp(v.f, tall);
      camera.position.copy(v.at).add(v.o);
    }
    if (!reduced) {
      v.m.x = THREE.MathUtils.damp(v.m.x, pointer.x, 2.5, d);
      v.m.y = THREE.MathUtils.damp(v.m.y, pointer.y, 2.5, d);
      v.right.copy(v.at).sub(camera.position).cross(camera.up).normalize();
      camera.position.addScaledVector(v.right, v.m.x * 0.35);
      camera.position.y += v.m.y * 0.2;
    }
    camera.position.y = Math.max(0.35, camera.position.y);
    camera.lookAt(v.at);
    v.roll = THREE.MathUtils.damp(v.roll, reduced ? 0 : -fly.v * 0.055, 3, d);
    camera.rotateZ(v.roll);
    // الجسم في النصف العلوي على الجوال، والنص تحته
    if (tall > 0) camera.setViewOffset(size.width, size.height, 0, size.height * 0.19 * tall, size.width, size.height);
    else if (camera.view?.enabled) camera.clearViewOffset();

    const { sun, key, rim, hemi } = lights.current;
    stage.bg.copy(col.bg);
    stage.rim.copy(col.rim);
    fog.color.copy(col.bg);
    const extra = tall * 5;
    fog.near = mood.near + extra;
    fog.far = mood.far + extra;
    gl.toneMappingExposure = mood.ex;
    hemi.color.copy(col.sky);
    hemi.groundColor.copy(col.ground);
    hemi.intensity = mood.hemi;
    const [x, y, z] = stage.char;
    sun.color.copy(col.sun);
    sun.intensity = mood.sunI;
    sun.position.set(x + mood.sunAt[0], y + mood.sunAt[1], z + mood.sunAt[2]);
    sun.target.position.set(x, y + 1, z);
    sun.target.updateMatrixWorld();
    // ضوء الوجه من جهة الكاميرا، وضوء حافة من خلفه
    key.color.copy(col.key);
    key.intensity = mood.keyI;
    v.o.copy(camera.position).sub(sun.target.position).normalize();
    v.right.set(v.o.z, 0, -v.o.x).normalize();
    key.position.copy(sun.target.position).addScaledVector(v.o, 3.2).addScaledVector(v.right, -1.8);
    key.position.y += 1.6;
    rim.color.copy(col.rim);
    rim.intensity = mood.rimI;
    rim.position.copy(sun.target.position).addScaledVector(v.o, -3).addScaledVector(v.right, mood.side ?? 2.6);
    rim.position.y += 2.4;

    if (floor.current) {
      floor.current.position.set(camera.position.x, 0, camera.position.z - 20);
      floor.current.material.color.copy(col.floor);
      floor.current.material.roughness = mood.rough ?? 1;
      floor.current.visible = w !== "work" && camera.position.y < 9;
    }
  }, -1);
  return null;
}

// غبار ونقاط سرعة حول الكاميرا، تلتف حولها بلا نهاية
function Air({ stage }) {
  const { gl, size } = useThree();
  const n = mobile ? 260 : 520;
  const { g, m, lg, lm } = useMemo(() => {
    const r = random(5);
    const a = new Float32Array(n * 3).map(() => r() * 26);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    const wrap = "vec3 wrap(vec3 q,vec3 c){ return mod(q-c+13.,26.)-13.+c; }";
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: softDot() }, cam: { value: new THREE.Vector3() }, t: { value: 0 }, scale: { value: 1 } },
      vertexShader: `uniform vec3 cam; uniform float t,scale; varying float a; ${wrap} void main(){ vec3 q=position; q.y+=t*.12; q.x+=sin(t*.3+position.z)*.3; q=wrap(q,cam); vec4 v=viewMatrix*vec4(q,1.); a=smoothstep(1.,3.,-v.z)*smoothstep(13.,7.,-v.z)*step(0.,q.y); gl_PointSize=(.035+.03*fract(position.x))*scale/-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: "uniform sampler2D map; varying float a; void main(){ gl_FragColor=vec4(1.,1.,1.,texture2D(map,gl_PointCoord).a*a*.75); }",
    });
    const k = 90;
    const lp = new Float32Array(k * 6);
    const e = new Float32Array(k * 2);
    for (let i = 0; i < k; i++) {
      const p = [r() * 26, r() * 26, r() * 26];
      lp.set([...p, ...p], i * 6);
      e.set([0, 1], i * 2);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    lg.setAttribute("end", new THREE.BufferAttribute(e, 1));
    const lm = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { cam: { value: new THREE.Vector3() }, vel: { value: new THREE.Vector3() }, o: { value: 0 } },
      vertexShader: `uniform vec3 cam,vel; attribute float end; varying float a; ${wrap} void main(){ vec3 q=wrap(position,cam); vec4 v0=viewMatrix*vec4(q,1.); q+=vel*end*.16; a=(1.-end)*smoothstep(2.5,5.,-v0.z)*smoothstep(13.,8.,-v0.z); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
      fragmentShader: "varying float a; uniform float o; void main(){ gl_FragColor=vec4(vec3(1.),a*o); }",
    });
    return { g, m, lg, lm };
  }, [n]);
  const last = useMemo(() => new THREE.Vector3(), []);
  const vel = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, clock }, dt) => {
    const d = Math.max(0.001, Math.min(dt, 0.05));
    if (stage.jump) last.copy(camera.position);
    vel.copy(camera.position).sub(last).divideScalar(d);
    last.copy(camera.position);
    m.uniforms.cam.value.copy(camera.position);
    m.uniforms.t.value = clock.elapsedTime;
    m.uniforms.scale.value = size.height * gl.getPixelRatio();
    lm.uniforms.cam.value.copy(camera.position);
    lm.uniforms.vel.value.lerp(vel, 0.15);
    lm.uniforms.o.value = reduced ? 0 : THREE.MathUtils.smoothstep(lm.uniforms.vel.value.length(), 2.5, 11) * 0.42;
  });
  return (
    <>
      <points geometry={g} material={m} frustumCulled={false} />
      <lineSegments geometry={lg} material={lm} frustumCulled={false} />
    </>
  );
}

function Floor({ floor }) {
  const rough = useMemo(() => {
    const r = random(9);
    const t = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = "#777";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        const s = 4 + r() * 42;
        const x = r() * w;
        const y = r() * h;
        const G = g.createRadialGradient(x, y, 0, x, y, s);
        const k = r() < 0.5 ? 30 : 220;
        G.addColorStop(0, `rgba(${k},${k},${k},.13)`);
        G.addColorStop(1, `rgba(${k},${k},${k},0)`);
        g.fillStyle = G;
        g.fillRect(x - s, y - s, 2 * s, 2 * s);
      }
    }, false);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(20, 20);
    return t;
  }, []);
  return (
    <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[170, 170]} />
      {mobile ? (
        <meshStandardMaterial roughnessMap={rough} roughness={0.7} metalness={0.3} />
      ) : (
        <MeshReflectorMaterial roughnessMap={rough} roughness={1} metalness={0.35} blur={[260, 70]} mixBlur={1.1} mixStrength={7} mixContrast={1} resolution={512} depthScale={0.4} minDepthThreshold={0.2} maxDepthThreshold={1.2} mirror={0.6} />
      )}
    </mesh>
  );
}

// المعالجة الأخيرة: انزلاق البكسلات بين العوالم، انحراف لوني، تظليل حواف وحبيبات
function Post({ stage }) {
  const { gl, size, viewport } = useThree();
  const k = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(1, 1, { samples: mobile ? 2 : 4, type: THREE.HalfFloatType });
    const m = new THREE.ShaderMaterial({
      depthTest: false,
      uniforms: { t: { value: rt.texture }, g: { value: 0 }, f: { value: 0 }, fade: { value: 0 }, bg: { value: new THREE.Color() } },
      vertexShader: "varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float g,f,fade; uniform vec3 bg;
        float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float n(float x){ float i=floor(x),r=fract(x); return mix(h(vec2(i,3.)),h(vec2(i+1.,3.)),r*r*(3.-2.*r)); }
        void main(){ vec2 u=v,c=v-.5;
          if(g>.001){ float col=floor(v.x*260.); float k=n(col*.045)*.65+h(vec2(col,1.))*.35; float edge=mix(1.45,-.5,g)+(k-.5)*.95; if(v.y>edge){ u.y=max(.02,edge)+(v.y-edge)*.05; u.x+=(h(vec2(col,9.))-.5)*.05; } }
          float ca=(.0007+g*.011)*length(c)*2.;
          vec3 o=vec3(texture2D(t,u+c*ca*2.).r,texture2D(t,u).g,texture2D(t,u-c*ca*2.).b);
          o*=1.-dot(c,c)*.42; o=o/(1.+max(vec3(0.),o-.85)*.6); o=mix(o,bg,fade);
          gl_FragColor=vec4(o,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb+=(h(fract(gl_FragCoord.xy*.013+f)+.7)-.5)*.03; }`,
    });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    q.frustumCulled = false;
    const sc = new THREE.Scene();
    sc.add(q);
    return { rt, m, sc, cam: new THREE.Camera() };
  }, []);
  useEffect(() => () => k.rt.dispose(), [k]);
  useEffect(() => {
    k.rt.setSize(size.width * viewport.dpr, size.height * viewport.dpr);
  }, [k, size, viewport.dpr]);
  useFrame(({ scene, camera, clock }) => {
    k.m.uniforms.g.value = reduced ? 0 : stage.g;
    k.m.uniforms.fade.value = reduced ? stage.g : 0;
    k.m.uniforms.bg.value.copy(stage.bg);
    k.m.uniforms.f.value = reduced ? 0 : (clock.elapsedTime * 7) % 1;
    gl.setRenderTarget(k.rt);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.render(k.sc, k.cam);
  }, 1);
  return null;
}

// يجهّز كل العوالم على كرت الشاشة قبل البداية حتى لا تتقطّع أول رحلة
function Warm({ groups, onReady }) {
  const { gl, scene, camera } = useThree();
  const n = useRef(0);
  useFrame(() => {
    const i = n.current++;
    if (i < ORDER.length) {
      for (const k of ORDER) groups.current[k].visible = k === ORDER[i];
      gl.compile(scene, camera);
      groups.current[ORDER[i]].traverse((o) => {
        for (const m of [].concat(o.material ?? [])) for (const k of ["map", "emissiveMap"]) if (m[k]?.image) gl.initTexture(m[k]);
      });
    } else if (i === ORDER.length + 3) onReady();
  }, -0.5);
  return null;
}

function Progress({ onProgress }) {
  const { progress } = useProgress();
  useEffect(() => onProgress(progress), [progress, onProgress]);
  return null;
}

export default function World({ start, onReady, onProgress }) {
  const stage = useMemo(newStage, []);
  const lights = useRef({});
  const floor = useRef();
  const groups = useRef({});
  const [dpr, setDpr] = useState(mobile ? 1.25 : 1.5);
  useMemo(() => {
    // الدخول: علي ينزل من السماء إلى مكانه
    fly.hold = true;
    fly.goal = start;
    fly.v = 0;
    fly.p = reduced ? start : start === 0 ? 0.3 : Math.max(start - 0.3, 0);
    if (worldAt(fly.p) !== stops[start].world) fly.p = start;
    fly.p = Math.min(LAST, fly.p);
  }, [start]);
  const set = (k) => (o) => (lights.current[k] = o);
  return (
    <>
    <Progress onProgress={onProgress} />
    <Canvas
      shadows
      frameloop="always"
      dpr={[1, dpr]}
      camera={{ fov: FOV, near: 0.1, far: 220 }}
      gl={{ antialias: false, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} flipflops={2} />
      <hemisphereLight ref={set("hemi")} />
      <directionalLight ref={set("sun")} castShadow shadow-mapSize={mobile ? [1024, 1024] : [2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-far={34} shadow-bias={-0.0006} shadow-normalBias={0.02} />
      <pointLight ref={set("key")} distance={9} decay={1.8} />
      <pointLight ref={set("rim")} distance={11} decay={1.8} />
      <Floor floor={floor} />
      <Suspense fallback={null}>
        {ORDER.map((k) => {
          const Set = sets[k];
          return (
            <group key={k} ref={(o) => (groups.current[k] = o)}>
              <Set />
            </group>
          );
        })}
        <Hero stage={stage} />
        <Air stage={stage} />
        <Director stage={stage} lights={lights} floor={floor} groups={groups} />
        <Warm groups={groups} onReady={onReady} />
        <Post stage={stage} />
      </Suspense>
    </Canvas>
    </>
  );
}
