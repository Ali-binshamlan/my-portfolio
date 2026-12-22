import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { projects } from "../components/MyProjectsData";
import { Glow, Slab, Towers } from "./kit";
import { canvasTex, faceTex, random } from "./textures";
import { first, fly } from "./journey";
import { screenAt, SEAT, SEAT_RY } from "./paths";

// ---------- 1. المكتب بين الأبراج ----------
const HOME = [
  { x: -8, z: -3, w: 5, h: 17, d: 6, ry: 0.12 },
  { x: -5.6, z: -11, w: 4.4, h: 22, d: 5 },
  { x: -12.5, z: -10, w: 5, h: 27, d: 5 },
  { x: -2.6, z: -21, w: 5, h: 25, d: 5 },
  { x: -10, z: -24, w: 6, h: 31, d: 5 },
  { x: 8.6, z: -4, w: 5, h: 19, d: 6, ry: -0.14 },
  { x: 7.4, z: -13, w: 4.6, h: 16, d: 5 },
  { x: 13.5, z: -13, w: 5, h: 28, d: 5 },
  { x: 5.4, z: -23, w: 5, h: 29, d: 5 },
  { x: 13, z: -28, w: 7, h: 35, d: 5 },
  { x: 1.2, z: -37, w: 6, h: 37, d: 5 },
];
const CODE = ["export default function Ali() {", "  const role = 'Software Engineer'", "  const stack = [", "    'Next.js', 'React',", "    'TypeScript',", "  ]", "  return <Portfolio />", "}"];

function Desk() {
  const chair = useRef();
  const screen = useMemo(
    () =>
      canvasTex(512, 320, (g) => {
        g.fillStyle = "#0b1a1d";
        g.fillRect(0, 0, 512, 320);
        g.font = "24px monospace";
        CODE.forEach((l, i) => {
          g.fillStyle = i % 3 === 0 ? "#8ffff0" : i % 3 === 1 ? "#ffd59a" : "#d8f3f0";
          g.fillText(l, 22, 44 + i * 34);
        });
      }),
    [],
  );
  // الكرسي يدور قليلاً لما يقوم علي ويطير
  useFrame(() => {
    const k = THREE.MathUtils.smoothstep(fly.p, 0.04, 0.42);
    chair.current.rotation.y = k * 2.4;
    chair.current.position.z = -0.02 - k * 0.35;
  });
  const wood = <meshStandardMaterial color="#6b4a33" roughness={0.55} />;
  const metal = <meshStandardMaterial color="#1a2224" roughness={0.35} metalness={0.7} />;
  const cloth = <meshStandardMaterial color="#20292c" roughness={0.9} />;
  return (
    <group position={[SEAT[0], 0, SEAT[2]]} rotation={[0, SEAT_RY, 0]}>
      <group position={[0, 0.05, 0.98]}>
        <RoundedBox args={[1.7, 0.045, 0.78]} radius={0.018} position={[0, 0.735, 0]} castShadow receiveShadow>
          {wood}
        </RoundedBox>
        {[-0.72, 0.72].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <boxGeometry args={[0.05, 0.76, 0.05]} />
              {metal}
            </mesh>
            <mesh position={[0, -0.03, 0]} castShadow>
              <boxGeometry args={[0.06, 0.035, 0.66]} />
              {metal}
            </mesh>
          </group>
        ))}
        {/* اللابتوب: لوحة المفاتيح باتجاه علي، والشعار المضيء باتجاهنا */}
        <group position={[0, 0.76, -0.12]}>
          <RoundedBox args={[0.42, 0.018, 0.29]} radius={0.008} position={[0, 0.01, -0.05]} castShadow>
            <meshStandardMaterial color="#aeb9bb" roughness={0.35} metalness={0.8} />
          </RoundedBox>
          <mesh position={[0, 0.0195, -0.03]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.36, 0.13]} />
            <meshStandardMaterial color="#12181a" roughness={0.8} />
          </mesh>
          <group position={[0, 0.02, 0.095]} rotation={[0.3, 0, 0]}>
            <RoundedBox args={[0.42, 0.28, 0.012]} radius={0.006} position={[0, 0.14, 0]} castShadow>
              <meshStandardMaterial color="#aeb9bb" roughness={0.35} metalness={0.8} />
            </RoundedBox>
            <mesh position={[0, 0.142, -0.0068]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.395, 0.247]} />
              <meshBasicMaterial map={screen} toneMapped={false} />
            </mesh>
          </group>
        </group>
        <mesh position={[0.56, 0.805, 0.05]} castShadow>
          <cylinderGeometry args={[0.042, 0.034, 0.095, 24]} />
          <meshStandardMaterial color="#e9e3d6" roughness={0.5} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-0.58, 0.775 + i * 0.034, 0.02]} rotation={[0, 0.2 - i * 0.22, 0]} castShadow>
            <boxGeometry args={[0.24, 0.03, 0.17]} />
            <meshStandardMaterial color={["#d8653b", "#e8dcc4", "#2f8f8a"][i]} roughness={0.8} />
          </mesh>
        ))}
      </group>
      <group ref={chair}>
        <RoundedBox args={[0.56, 0.08, 0.52]} radius={0.036} position={[0, 0.385, 0.06]} castShadow>
          {cloth}
        </RoundedBox>
        <RoundedBox args={[0.5, 0.17, 0.06]} radius={0.028} position={[0, 0.49, -0.21]} rotation={[-0.12, 0, 0]} castShadow>
          {cloth}
        </RoundedBox>
        <mesh position={[0, 0.21, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.3, 12]} />
          {metal}
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
            <mesh position={[0, 0.075, 0.15]} castShadow>
              <boxGeometry args={[0.045, 0.03, 0.3]} />
              {metal}
            </mesh>
            <mesh position={[0, 0.03, 0.29]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.04, 14]} />
              {metal}
            </mesh>
          </group>
        ))}
      </group>
      <pointLight position={[0, 1.0, 0.72]} intensity={0.9} distance={2} color="#bff8ff" />
    </group>
  );
}

export function Home() {
  return (
    <>
      <Towers list={HOME} color="#a3b1ad" />
      <Desk />
      <Glow p={[2.6, 8.4, -1.6]} s={[9, 18]} c="#b8fff4" o={0.2} shaft r={-0.12} />
      <Glow p={[1, 5, -16]} s={30} c="#6fe0d8" o={0.2} />
    </>
  );
}

// ---------- 2. وادي السنوات ----------
const EXP = (() => {
  const r = random(41);
  const out = [];
  for (let i = 0; i < 7; i++) {
    out.push({ x: -8.5 - r() * 3, z: 2 - i * 8.5, w: 4 + r() * 1.6, h: 11 + r() * 9, d: 5, ry: 0.1 });
    out.push({ x: 9.5 + r() * 3, z: -2 - i * 8.5, w: 4 + r() * 1.6, h: 12 + r() * 10, d: 5, ry: -0.1 });
  }
  out.push({ x: -3, z: -52, w: 6, h: 26, d: 5 }, { x: 5, z: -58, w: 7, h: 33, d: 5 });
  return out;
})();
const YEARS = ["2023", "2025", "2026"];

export function Exp() {
  const faces = useMemo(() => YEARS.map((y) => faceTex(y, 512, 1180, { size: 176, y: 56, x: 38, color: "#fff0da" })), []);
  return (
    <>
      <Towers list={EXP} color="#c98a5c" />
      {YEARS.map((y, i) => (
        <Slab key={y} position={[2.75, 2.7 + i * 0.5, 0.4 - i * 11]} rotation={[0, -0.34, 0]} size={[2.5, 5.4 + i, 0.5]} color="#8a5634" tex={faces[i]} glow={0.95} />
      ))}
      <Glow p={[5, 11, -60]} s={56} c="#ffd9a4" o={0.55} />
      <Glow p={[4, 9, -8]} s={[12, 20]} c="#ffe2b8" o={0.16} shaft r={0.2} />
    </>
  );
}

// ---------- 3. برج المشاريع ----------
const WORK = (() => {
  const r = random(23);
  const top = 5 + projects.length * 5.6;
  const out = [{ x: 0, z: 0, w: 5.4, d: 5.4, h: top + 14, taper: 0.93 }];
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * Math.PI * 2 + r() * 0.12;
    const R = 25 + r() * 12;
    out.push({ x: Math.sin(a) * R, z: Math.cos(a) * R, w: 5 + r() * 3, d: 5 + r() * 2, h: 26 + r() * 52, ry: a });
  }
  return out;
})();
const SW = 4.6;
const SH = SW / 1.6;

function Screen({ n, map }) {
  const { a, y } = screenAt(n);
  const mat = useRef();
  const grp = useRef();
  const tex = useMemo(() => {
    const t = map.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.repeat.set(1, 450 / 1440);
    t.offset.set(0, 1 - 450 / 1440);
    return t;
  }, [map]);
  const seen = useRef(0);
  useFrame(({ clock }, dt) => {
    const d = Math.abs(fly.p - (first.work + n));
    grp.current.visible = d < 3.2;
    if (!grp.current.visible) return;
    const on = 1 - THREE.MathUtils.smoothstep(d, 0.12, 0.8);
    mat.current.color.setScalar(0.32 + on * 0.66);
    // الصفحة تنزل ببطء داخل الشاشة وأنت واقف عندها
    seen.current = d < 0.1 ? seen.current + dt : 0;
    const go = Math.max(0, seen.current - 2.2);
    const goal = 1 - 450 / 1440 - (0.5 - 0.5 * Math.cos(Math.min(go * 0.16, Math.PI * 200))) * (1 - 450 / 1440) * 0.8;
    tex.offset.y += (goal - tex.offset.y) * Math.min(1, dt * 4);
    grp.current.position.y = y + Math.sin(clock.elapsedTime * 0.7 + n) * 0.05;
    grp.current.scale.setScalar(0.9 + on * 0.1);
  });
  return (
    <group ref={grp} position={[Math.sin(a) * 4.7, y, Math.cos(a) * 4.7]} rotation={[0, a, 0]}>
      <RoundedBox args={[SW + 0.16, SH + 0.16, 0.14]} radius={0.05}>
        <meshStandardMaterial color="#0c1619" roughness={0.3} metalness={0.7} />
      </RoundedBox>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[SW, SH]} />
        <meshBasicMaterial ref={mat} map={tex} toneMapped={false} fog={false} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 0.2, -1.1]}>
          <boxGeometry args={[0.09, 0.09, 2.2]} />
          <meshStandardMaterial color="#1c2a2f" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export function Work() {
  const maps = useTexture(projects.map((p) => `/flight/${p.id}.webp`));
  const halo = useRef();
  useFrame(({ camera }) => {
    halo.current.position.set(-camera.position.x * 0.9, camera.position.y + 3, -camera.position.z * 0.9);
    halo.current.lookAt(camera.position);
  });
  return (
    <>
      <Towers list={WORK} color="#8fa7ae" />
      {projects.map((p, n) => (
        <Screen key={p.id} n={n} map={maps[n]} />
      ))}
      <group ref={halo}>
        <Glow p={[0, 0, 0]} s={48} c="#9deeff" o={0.24} />
      </group>
    </>
  );
}

// ---------- 4. أعمدة المهارات ----------
const COLUMNS = [
  ["React", 1.35, 0.6, 3.6], ["Next.js", 3.95, 1.5, 4.7], ["TypeScript", -1.35, -2.4, 7.1], ["Redux", 6.6, 0.5, 3.3],
  ["Tailwind", 2.4, -3.8, 6.7], ["REST APIs", -4.3, -5.2, 5.4], ["JavaScript", 5.4, -6.4, 7.6], ["Git", -4.4, -0.6, 2.6],
  ["CI/CD", 8.6, -4.8, 5.9], ["CSS3", 2.5, 4.2, 1.45], ["HTML5", 5.1, 3.9, 2.05],
];
export function Skills() {
  const faces = useMemo(() => COLUMNS.map(([n, , , h]) => faceTex(n, 512, Math.round((512 * h) / 2.05), { size: 100, y: 42, x: 34, color: "#fff0e8" })), []);
  const refs = useRef([]);
  const hall = useMemo(() => {
    const r = random(77);
    return Array.from({ length: 12 }, (_, i) => ({ x: (i - 5.5) * 6.2 + r() * 2, z: -20 - r() * 16, w: 4 + r() * 2, d: 4, h: 12 + r() * 20 }));
  }, []);
  // الأعمدة ترتفع من الأرض وأنت تنزل عليها
  useFrame(({ clock }) => {
    const k = fly.p - (first.skills - 0.5);
    refs.current.forEach((m, i) => {
      if (!m) return;
      const h = COLUMNS[i][3];
      const t = THREE.MathUtils.clamp((k - 0.1 - i * 0.018) / 0.3, 0, 1);
      const e = 1 - (1 - t) ** 3;
      m.position.y = h / 2 - (1 - e) * (h + 0.4) + Math.sin(clock.elapsedTime * 0.6 + i * 1.3) * 0.05 * e - 0.05;
    });
  });
  return (
    <>
      <Towers list={hall} color="#b0606a" />
      {COLUMNS.map(([n, x, z, h], i) => (
        <group key={n} ref={(m) => (refs.current[i] = m)} position={[x, h / 2, z]}>
          <Slab size={[2.05, h, 2.05]} rotation={[0, -0.1, 0]} color="#8f3f49" tex={faces[i]} glow={0.95} />
        </group>
      ))}
      <Glow p={[-7, 9, -18]} s={36} c="#ffb394" o={0.36} />
    </>
  );
}

// ---------- 5. ليل الرياض ----------
export function Contact() {
  const city = useMemo(() => {
    const r = random(12);
    return Array.from({ length: 58 }, (_, i) => ({ x: (i - 29) * 2.4 + r() * 1.4, z: -24 - r() * 34, w: 2 + r() * 1.8, d: 2.4, h: 4 + r() * 11, taper: 0.97 }));
  }, []);
  const king = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.2, 0);
    s.bezierCurveTo(-2.7, 8, -2.5, 18, -1.35, 26);
    s.lineTo(-1.05, 26);
    s.bezierCurveTo(-1.05, 19.5, -0.7, 17.2, 0, 17.2);
    s.bezierCurveTo(0.7, 17.2, 1.05, 19.5, 1.05, 26);
    s.lineTo(1.35, 26);
    s.bezierCurveTo(2.5, 18, 2.7, 8, 2.2, 0);
    return new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: false, curveSegments: 32 });
  }, []);
  useEffect(() => () => king.dispose(), [king]);
  return (
    <>
      <Towers list={city} color="#6d8bc4" busy glow={1.15} />
      <group position={[9, 0, -46]}>
        <mesh geometry={king}>
          <meshStandardMaterial color="#6f90cf" roughness={0.35} metalness={0.4} emissive="#26458a" emissiveIntensity={0.9} />
        </mesh>
        <mesh position={[0, 25.8, 0.9]}>
          <boxGeometry args={[2.45, 0.35, 0.8]} />
          <meshBasicMaterial color="#dcebff" fog={false} />
        </mesh>
      </group>
      <Glow p={[9, 14, -48]} s={52} c="#7aa4ff" o={0.36} />
    </>
  );
}
