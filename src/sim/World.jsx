import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Coder, CodeSource, Symbol3D } from "./Coder";
import { applyWave, wave } from "./wave";
import { sim, intro, reduced } from "./director";
import { CAM_Z, FOV, layout } from "./layout";

const damp = THREE.MathUtils.damp;

function WaveGroup({ role, children }) {
  const ref = useRef();
  const fx = useRef();
  useLayoutEffect(() => {
    fx.current = applyWave(ref.current, role);
    return () => fx.current.clean();
  }, [role]);
  useFrame(() => fx.current.show(sim.active));
  return <group ref={ref}>{children}</group>;
}

// يعلن أن الملفات تحمّلت (لا يُركّب إلا بعد انتهاء Suspense)
function Ready({ step, onReady }) {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    onReady();
    intro(step);
  }, [step, onReady]);
  return null;
}

function Rig({ rig, step, onReady }) {
  const size = useThree((s) => s.size);
  const L = useMemo(() => layout(size.width, size.height), [size]);
  const turn = useRef();
  useLayoutEffect(() => {
    const p = step ? L.work : L.home;
    if (!rig.current.userData.placed) {
      rig.current.position.set(p.x, p.y, 0);
      rig.current.scale.setScalar(p.s);
      turn.current.rotation.y = p.ry;
      rig.current.userData.placed = true;
    }
  }, [L, rig, step]);
  useFrame((s, dt) => {
    const g = rig.current;
    const p = sim.step ? L.work : L.home;
    const d = Math.min(dt, 0.05);
    const soft = reduced() ? 40 : 2.6;
    g.position.x = damp(g.position.x, p.x, soft, d);
    g.position.y = damp(g.position.y, p.y, soft, d);
    g.scale.setScalar(damp(g.scale.x, p.s, soft, d));
    turn.current.rotation.y = damp(turn.current.rotation.y, p.ry + s.pointer.x * 0.22, soft, d);
    wave.uO.value.set(g.position.x, g.position.y + 1.4 * g.scale.x, 0.5);
  });
  return (
    <group ref={rig}>
      <group ref={turn}>
        <Suspense fallback={null}>
          <WaveGroup role={sim.roles.coder}>
            <CodeSource>{(tex) => <Coder tex={tex} />}</CodeSource>
          </WaveGroup>
          <WaveGroup role={sim.roles.home}>
            <Symbol3D text="{ }" position={[-0.85, 2.8, -0.6]} color="#2c3cff" size={0.24} speed={0.8} />
            <Symbol3D text="</>" position={[0.55, 3.0, -0.6]} color="#11151c" size={0.2} />
          </WaveGroup>
          <Ready step={step} onReady={onReady} />
        </Suspense>
      </group>
    </group>
  );
}

// R3F ينسخ قيم uniforms عند تمريرها كخاصية، فننشئ المادة بأنفسنا لتبقى مشتركة مع المخرج
function useShader(uniforms, vertexShader, fragmentShader, extra) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, uniforms, vertexShader, fragmentShader, ...extra }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

const NOISE = `vec3 flow(vec3 p,float t){ return vec3(sin(p.y*1.7+t)+cos(p.z*1.3-t*.7), sin(p.z*1.9-t*.8)+cos(p.x*1.5+t), sin(p.x*1.6+t*.9)+cos(p.y*1.4-t)); }`;

const FLOOR_V = `uniform float uR,uT,uPx; uniform vec3 uO; uniform vec2 uPtr; varying float vA; varying float vH;
          void main(){ vec3 p=position; float r=length(p.xz); vec4 w=modelMatrix*vec4(p,1.);
            float d=distance(w.xz,uO.xz); float h=exp(-pow((d-uR+.6)*1.5,2.));
            w.y += h*.42 + exp(-dot(p.xz-uPtr,p.xz-uPtr)*1.1)*.13 + sin(r*1.6-uT*.9)*.018;
            vH=h; vA=(1.-smoothstep(3.,8.5,r));
            vec4 mv=viewMatrix*w; gl_Position=projectionMatrix*mv; gl_PointSize=(.024+h*.02)*uPx/-mv.z; }`;
const FLOOR_F = `uniform vec3 uWire; varying float vA; varying float vH;
          void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(mix(vec3(.44,.48,.55),uWire,vH), vA*mix(.6,1.,vH)); }`;
const PLANE_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const PLANE_F = `uniform sampler2D uA; uniform vec2 uVA,uSize; uniform float uReveal; varying vec2 vUv;
              float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
              void main(){ vec2 q=abs((vUv-.5)*uSize)-uSize*.5+.09; float d=length(max(q,0.))-.09; if(d>0.) discard;
                if(h2(floor(vUv*vec2(50.,31.)))>uReveal) discard;
                gl_FragColor=vec4(texture2D(uA,vec2(vUv.x,1.-(uVA.x+(1.-vUv.y)*uVA.y))).rgb,1.);
                #include <colorspace_fragment>
              }`;
const DUST_V = `attribute vec2 g; attribute vec3 rnd;
            uniform sampler2D uA,uB; uniform vec2 uVA,uVB,uSize; uniform mat4 uM; uniform vec3 uFloor; uniform float uMix,uBurst,uT,uPx,uCell;
            varying vec3 vC; varying float vE,vK,vAl;
            ${NOISE}
            void main(){
              float e=smoothstep(0.,1.,clamp(uMix*1.7-rnd.x*.45-g.x*.25,0.,1.));
              float k=clamp(uBurst*1.7-g.x*.55-rnd.x*.15,0.,1.); float b=sin(k*3.14159); b*=b;
              vec3 local=vec3((g-.5)*uSize,0.);
              local += b*((rnd-.5)*vec3(1.5,1.5,1.)+vec3(.25,0.,rnd.y*1.9)) + b*flow(local*1.3+rnd*.6,uT*1.4)*.22;
              vec3 screen=(uM*vec4(local,1.)).xyz; vec3 ground=uFloor+position;
              float air=sin(e*3.14159);
              vec3 w=mix(ground,screen,e)+air*((rnd-.5)*vec3(2.6,2.2,2.2)+flow(position*.7+rnd,uT)*.35);
              vec3 ca=texture2D(uA,vec2(g.x,1.-(uVA.x+(1.-g.y)*uVA.y))).rgb;
              vec3 cb=texture2D(uB,vec2(g.x,1.-(uVB.x+(1.-g.y)*uVB.y))).rgb;
              vC=mix(ca,cb,step(.5,k)); vE=e; vK=max(b,air); vAl=smoothstep(0.,.12,e);
              vec4 mv=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*mv;
              gl_PointSize=mix(uCell,uCell*mix(.35,1.05,rnd.z),vK)*uPx/-mv.z; }`;
const DUST_F = `uniform vec3 uWire; varying vec3 vC; varying float vE,vK,vAl;
            void main(){ if(vK>.12 && length(gl_PointCoord-.5)>.5) discard;
              gl_FragColor=vec4(vC,1.);
              #include <colorspace_fragment>
              gl_FragColor=vec4(mix(gl_FragColor.rgb,uWire,vK*.28),vAl); }`;

// أرضية من نقاط: الموجة ترفعها وهي تمر، والمؤشر يرفعها بلطف
function Floor({ rig }) {
  const ref = useRef();
  const { geo, uniforms } = useMemo(() => {
    const pts = [];
    for (let r = 0.5; r < 9; r += 0.17) {
      const n = Math.round((Math.PI * 2 * r) / 0.17);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r;
        pts.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return { geo, uniforms: { ...wave, uT: { value: 0 }, uPx: { value: 1 }, uPtr: { value: new THREE.Vector2(99, 99) } } };
  }, []);
  const mat = useShader(uniforms, FLOOR_V, FLOOR_F, { depthWrite: false });
  useFrame((s, dt) => {
    const o = ref.current;
    o.position.copy(rig.current.position);
    uniforms.uT.value += dt;
    uniforms.uPx.value = (s.size.height * s.viewport.dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    const w = s.viewport.width / 2;
    uniforms.uPtr.value.lerp({ x: s.pointer.x * w - o.position.x, y: 1.6 - s.pointer.y * 2.5 }, 0.08);
  });
  return (
    <points ref={ref} geometry={geo} material={mat} frustumCulled={false}>
    </points>
  );
}

// جزيئات تطير من الأرض وتتجمع كشاشة المشروع، ثم تصير صورة واضحة
function ProjectScreen({ rig }) {
  const size = useThree((s) => s.size);
  const small = size.width < 700;
  const L = useMemo(() => layout(size.width, size.height).screen, [size]);
  const holder = useRef();
  const plane = useRef();
  const pts = useRef();
  const cols = small ? 120 : 200;
  const rows = small ? 75 : 125;

  const geo = useMemo(() => {
    const n = cols * rows;
    const g = new Float32Array(n * 2), rnd = new Float32Array(n * 3), floor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      g[i * 2] = ((i % cols) + 0.5) / cols;
      g[i * 2 + 1] = (Math.floor(i / cols) + 0.5) / rows;
      for (let k = 0; k < 3; k++) rnd[i * 3 + k] = Math.random();
      const a = Math.random() * Math.PI * 2, r = 0.8 + Math.sqrt(Math.random()) * 5.5;
      floor.set([Math.cos(a) * r, 0, Math.sin(a) * r], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(floor, 3));
    geo.setAttribute("g", new THREE.BufferAttribute(g, 2));
    geo.setAttribute("rnd", new THREE.BufferAttribute(rnd, 3));
    return geo;
  }, [cols, rows]);
  useEffect(() => () => geo.dispose(), [geo]);

  const uniforms = useMemo(
    () => ({
      uMix: sim.mix, uBurst: sim.burst, uReveal: sim.reveal, uA: sim.texA, uB: sim.texB, uVA: sim.viewA, uVB: sim.viewB,
      uM: { value: new THREE.Matrix4() }, uFloor: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2() },
      uT: { value: 0 }, uPx: { value: 1 }, uCell: { value: 0.03 }, uWire: wave.uWire,
    }),
    []
  );
  const planeMat = useShader(uniforms, PLANE_V, PLANE_F);
  const dustMat = useShader(uniforms, DUST_V, DUST_F);
  useFrame((s, dt) => {
    const h = holder.current;
    const p = s.pointer;
    h.rotation.y = damp(h.rotation.y, L.ry + p.x * 0.07, 4, dt);
    h.rotation.x = damp(h.rotation.x, -p.y * 0.05, 4, dt);
    h.updateMatrixWorld();
    uniforms.uM.value.copy(h.matrixWorld);
    uniforms.uFloor.value.copy(rig.current.position);
    uniforms.uSize.value.set(L.w, L.h);
    uniforms.uCell.value = (L.w / cols) * 1.12;
    uniforms.uT.value += dt;
    uniforms.uPx.value = (s.size.height * s.viewport.dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    const has = !!sim.texA.value;
    plane.current.visible = has && sim.reveal.value > 0.001;
    pts.current.visible = has && sim.mix.value > 0.001 && sim.reveal.value < 0.999;
    // الصفحة تنزل ببطء داخل الشاشة
    const v = sim.viewA.value;
    if (sim.reveal.value > 0.99 && !sim.busy && !reduced()) {
      plane.current.userData.t = (plane.current.userData.t ?? 0) + dt;
      const t = Math.max(0, plane.current.userData.t - 1.2) * 0.045;
      v.x = (1 - v.y) * (0.5 - 0.5 * Math.cos(t * Math.PI));
    } else if (sim.busy) plane.current.userData.t = 0;
  });

  return (
    <>
      <group ref={holder} position={[L.x, L.y, 0]} rotation={[0, L.ry, 0]}>
        <mesh ref={plane} material={planeMat} visible={false}>
          <planeGeometry args={[L.w, L.h]} />
        </mesh>
      </group>
      <points ref={pts} geometry={geo} material={dustMat} frustumCulled={false} visible={false}>
      </points>
    </>
  );
}

export default function World({ step, onReady }) {
  const rig = useRef();
  return (
    <Canvas camera={{ position: [0, 0, CAM_Z], fov: FOV }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }} eventSource={document.getElementById("root")} eventPrefix="client">
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 6, 6]} intensity={2.1} />
      <directionalLight position={[-5, 3, 4]} intensity={1.1} color="#dfe6ff" />
      <pointLight position={[3, 3, -3]} intensity={26} color="#8fa2ff" />
      <Rig rig={rig} step={step} onReady={onReady} />
      <Floor rig={rig} />
      <ProjectScreen rig={rig} />
    </Canvas>
  );
}
