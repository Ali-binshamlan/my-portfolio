import { useMemo } from "react";
import * as THREE from "three";
import { facade, shaftTex, softDot, towerGeometry } from "./textures";

export function Glow({ p, s, c, o = 0.5, shaft = false, r = 0 }) {
  return (
    <mesh position={p} rotation={[0, 0, r]}>
      <planeGeometry args={Array.isArray(s) ? s : [s, s]} />
      <meshBasicMaterial map={shaft ? shaftTex() : softDot()} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
    </mesh>
  );
}

export function Towers({ list, color, busy = false, glow = 1.5 }) {
  const geo = useMemo(() => towerGeometry(list), [list]);
  const f = facade();
  return (
    <mesh geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial map={f.map} vertexColors color={color} roughness={0.95} emissiveMap={busy ? f.many : f.few} emissive="#ffffff" emissiveIntensity={glow} />
    </mesh>
  );
}

export function Slab({ size, tex, color, glow = 1, ...rest }) {
  return (
    <mesh castShadow receiveShadow {...rest}>
      <boxGeometry args={size} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} color={color} roughness={0.82} emissiveMap={i === 4 ? tex : null} emissive={i === 4 ? "#ffffff" : "#000000"} emissiveIntensity={glow} />
      ))}
    </mesh>
  );
}
