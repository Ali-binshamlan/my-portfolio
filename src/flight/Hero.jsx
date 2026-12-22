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
const TRAIL = 70;

// علي: يجلس، يطفو، ويطير باتجاه حركته الفعلية
export default function Hero({ stage }) {
  const { scene, animations } = useGLTF(URL);
  const root = useRef();
  const { actions } = useAnimations(animations, root);
  const s = useMemo(
    () => ({ pos: new THREE.Vector3(), last: new THREE.Vector3(), vel: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), dir: new THREE.Vector3(), q: new THREE.Quaternion(), qy: new THREE.Quaternion(), w: { sit: 1, float: 0, fly: 0 }, look: new THREE.Vector2(), world: null }),
    [],
  );
  const head = useMemo(() => scene.getObjectByName("head"), [scene]);

  useEffect(() => {
    scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = o.name !== "eyes";
      o.frustumCulled = false;
      if (o.material.map) o.material.map.anisotropy = 8;
      if (o.name === "eyes") o.material.envMapIntensity = 0.4;
    });
    for (const k of ["sit", "float", "fly"]) actions[k]?.reset().play().setEffectiveWeight(k === "sit" ? 1 : 0);
  }, [scene, actions]);

  // أثر خفيف من الضوء خلفه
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
    s.vel.lerp(s.dir, fresh ? 1 : 1 - Math.exp(-d * 7));
    s.world = stage.world;

    const speed = s.vel.length();
    const rise = speed > 0.01 ? s.vel.y / speed : 0;
    const seated = stage.world === "home" ? 1 - THREE.MathUtils.smoothstep(fly.p, 0.015, 0.1) : 0;
    // للأسفل ينزل واقفاً، وللأعلى أو للأمام يمتد ويطير
    const flying = THREE.MathUtils.smoothstep(speed, 0.8, 4.2) * THREE.MathUtils.smoothstep(rise, -0.75, -0.1) * (1 - seated);
    const goal = { sit: seated, fly: flying * (1 - seated), float: (1 - flying) * (1 - seated) };
    for (const k in goal) {
      s.w[k] = fresh ? goal[k] : THREE.MathUtils.damp(s.w[k], goal[k], 6, d);
      actions[k]?.setEffectiveWeight(Math.max(1e-4, s.w[k]));
    }

    // محور الجسم يتبع اتجاه الطيران
    s.dir.copy(UP);
    if (speed > 0.05) s.dir.lerp(s.vel.clone().divideScalar(speed), flying * 0.82).normalize();
    s.up.lerp(s.dir, fresh ? 1 : 1 - Math.exp(-d * 6)).normalize();
    s.q.setFromUnitVectors(UP, s.up);
    s.qy.setFromAxisAngle(UP, yaw + (1 - seated) * Math.sin(t * 0.5) * 0.08);
    const g = root.current;
    g.quaternion.copy(s.q).multiply(s.qy);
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
      P.setXYZ(i, g.position.x + r(), g.position.y + 0.1 + r(), g.position.z + r());
      L.array[i] = s.w.fly;
    }
    P.needsUpdate = L.needsUpdate = true;
    trail.m.uniforms.scale.value = size.height * gl.getPixelRatio();
    trail.m.uniforms.tint.value.copy(stage.rim);
  });

  return (
    <>
      <group ref={root}>
        <primitive object={scene} />
      </group>
      <points geometry={trail.g} material={trail.m} frustumCulled={false} />
    </>
  );
}
