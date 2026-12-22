// بناء الحارة: بيوت طينية، رايات الخبرات، لقطات المشاريع، ساحة المهارات، ولوحة التواصل
import * as THREE from "three";
import { rng } from "./rng";
import { KIND, mat, shared, sm } from "./gfx";
import { HREFS, T as text, works } from "./content";
import { firstOf, LAST, stops } from "./route";
import * as T from "./textures";
import { createPieces } from "./pieces";
import { SYMBOLS } from "./symbols";
import { buildDecor, PENNANTS } from "./decor";
import { createLife } from "./life";

const { LIME, WOOD, FLAGS } = T;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const V2 = (x, y) => new THREE.Vector2(x, y);
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

const TOOLS = [
  ["Next.js", -2.6, 5.4, 9],
  ["React", 2.5, 6.4, 10],
  ["TypeScript", 5.6, 4.6, 13],
  ["Node.js", -6.2, 7.6, 14],
  ["Tailwind", 0, 9.2, 15],
  ["REST APIs", -9.4, 4.8, 17],
  ["Redux", 9.6, 8.4, 18],
  ["Git", 4.8, 11.2, 20],
  ["JavaScript", -4.6, 11.8, 20],
  ["CSS3", -11.6, 10.2, 22],
  ["CI/CD", 12.6, 4.8, 21],
  ["HTML5", 0.4, 13.8, 23],
  ["Express", 9.4, 13.2, 24],
];
const TOOL_COLORS = ["#e4572e", "#2f62d8", "#f3b61f", "#2f9aa0", "#8c5bd6"];

export async function buildWorld(scene, tick, found) {
  const parts = { hits: [], exhibits: [], sway: [], kites: [] };
  // ما يبعد عن الزائر يُرسم لاحقاً: كل مهمة لها مكان على الطريق
  const jobs = [];
  const later = (s, run) => jobs.push({ s, run });
  const NEAR = 30;
  const take = async (job) => {
    job.wait ??= job.run();
    await job.wait;
    if (jobs.includes(job)) jobs.splice(jobs.indexOf(job), 1);
  };
  parts.near = (s) => jobs.filter((j) => j.s > s - 12 && j.s < s + NEAR);
  // يجهّز ما حول مكان معيّن
  parts.ensure = async (s) => {
    for (const j of parts.near(s)) await take(j);
  };
  // يجهّز الأقرب لعلي أولاً، مهمة واحدة كل مرة
  parts.next = async (s) => {
    const gap = (j) => (j.s < s ? (s - j.s) * 2 : j.s - s);
    const job = jobs.reduce((a, b) => (!a || gap(b) < gap(a) ? b : a), null);
    if (job) await take(job);
    return jobs.length > 0;
  };
  const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], parent = scene) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(...p);
    o.rotation.set(...r);
    parent.add(o);
    return o;
  };
  const group = (p, parent = scene) => {
    const g = new THREE.Group();
    g.position.set(...p);
    parent.add(g);
    return g;
  };
  // الرسم يأخذ وقتاً، فنترك المتصفح يتنفس بعد كل لوحة وتتحرك نسبة التحميل
  const draw = async (fn) => {
    const r = fn();
    await tick();
    return r;
  };

  const lime = mat({ color: LIME });
  const wood = mat({ color: WOOD });
  const iron = mat({ color: "#333", dark: 0.75 });
  const at = (i) => stops[i].at;
  const plazaAt = at(firstOf("skills"));
  const contactAt = at(LAST);
  const alleyEnd = at(firstOf("skills") - 1) + 7;

  // ===== البيوت
  const faces = [
    await draw(() => T.facade(3)),
    await draw(() =>
      T.facade(11, {
        rows: [
          [104, 5, 84, 140],
          [400, 4, 92, 160],
          [700, 4, 92, 160],
          [1000, 2, 130, 210],
        ],
      }),
    ),
    await draw(() =>
      T.facade(24, {
        rows: [
          [96, 3, 120, 160],
          [470, 2, 150, 240],
          [840, 3, 110, 180],
          [1150, 2, 90, 140],
        ],
      }),
    ),
  ].map((s) => sm(s));
  const face = (i) => faces[i % 3];
  const house = (x, z, w, h, d, i) => {
    const g = group([x, 0, z]);
    const geo = box(w, h, d);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++)
      if (pos.getY(k) > 0) {
        pos.setX(k, pos.getX(k) * 0.93);
        pos.setZ(k, pos.getZ(k) * 0.95);
      }
    geo.computeVertexNormals();
    const a = face(i);
    const b = face(i + 1);
    add(geo, [a, a, lime, lime, b, b], [0, h / 2, 0], [0, 0, 0], g);
    for (let k = 0; k < 3; k++) add(box(0.5, 0.32, 0.5), lime, [(k - 1) * w * 0.38, h + 0.12, d * (k % 2 ? 0.42 : -0.42)], [0, 0, 0], g);
    if (i % 2) add(box(w * 0.5, 1.7, d * 0.45), [b, b, lime, lime, b, b], [0, h + 0.85, -d * 0.12], [0, 0, 0], g);
  };
  const r = rng(5);
  let n = 0;
  for (let z = 6; z < alleyEnd; z += 7.3) {
    house(-6.5, -z, 7, 11 + r() * 6, 7.1, n++);
    house(6.5, -z - 1.6, 7, 11 + r() * 6, 7.1, n++);
  }
  const back = contactAt + 26;
  for (let k = 0; k < 9; k++) house((k - 4) * 7.6, -back - (k % 2) * 5, 7, 15 + r() * 10, 7, n++);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) house(s * (19 + k * 2), -alleyEnd - 8 - k * 9, 7, 11 + r() * 6, 7.4, n++);

  // ===== الأرض
  const paving = await draw(T.groundTex);
  add(plane(7.6, alleyEnd + 6), sm(paving, { rep: [1, (alleyEnd + 6) / 15], flat: 1 }), [0, 0, -(alleyEnd - 2) / 2], [-Math.PI / 2, 0, 0]);
  add(plane(38, 45), sm(paving, { rep: [5, 3], flat: 1 }), [0, -0.01, -alleyEnd - 23], [-Math.PI / 2, 0, 0]);
  add(plane(500, 500), mat({ color: "#efd9b0", flat: 1 }), [0, -0.05, -100], [-Math.PI / 2, 0, 0]);

  // ===== حبال وأعلام
  const rope = (a, b, sag, count, fn) => {
    const pts = Array.from({ length: 17 }, (_, k) => {
      const t = k / 16;
      return a
        .clone()
        .lerp(b, t)
        .add(V3(0, -sag * 4 * t * (1 - t), 0));
    });
    const c = new THREE.CatmullRomCurve3(pts);
    add(new THREE.TubeGeometry(c, 28, 0.014, 5), iron);
    for (let k = 1; k <= count; k++) fn(c.getPointAt(k / (count + 1)), k);
  };
  const flagGeo = new THREE.ShapeGeometry(new THREE.Shape([V2(-0.17, 0), V2(0.17, 0), V2(0, -0.42)]));
  const flagMats = FLAGS.map((color) => mat({ color, sway: 0.6 }));
  const pennants = PENNANTS ? PENNANTS.map((color) => mat({ color, sway: 0.6 })) : flagMats;
  const workAt = at(firstOf("projects"));
  for (const [z, y] of [
    [8, 7.2],
    [23, 7.4],
    [workAt - 7, 7],
    [workAt + 13, 7.6],
    [workAt + 33, 7.2],
  ])
    rope(V3(-3.1, y, -z), V3(3.1, y + 0.4, -z - 1.4), 0.7, 9, (p, k) => add(flagGeo, pennants[k % 4], [p.x, p.y, p.z], [0, 0.2 * ((k % 3) - 1), 0]));
  add(box(6.6, 2.1, 2.4), [face(1), face(1), lime, lime, sm(await draw(() => T.facade(40)), { rep: [1, 0.16] }), lime], [0, 9, -(workAt - 5.5)]);

  // ===== لوحة معلقة عند بداية كل قسم
  const hang = (label, z, y, seed) => {
    const g = group([0, y, -z]);
    later(z, async () => add(box(2.5, 0.78, 0.07), sm(await draw(() => T.signTex(label, seed)), { glow: 0.85 }), [0, 0, 0], [0, 0, 0], g));
    for (const x of [-1, 1]) add(box(0.03, 0.8, 0.03), iron, [x, 0.75, 0], [0, 0, 0], g);
    rope(V3(-3.1, y + 1.25, -z), V3(3.1, y + 1.25, -z), 0.1, 0);
    return g;
  };
  // لوحة الخبرات خلف الاسم الكبير، فتنزل بعد ما يمر علي من تحته
  parts.signs = [
    hang(text.places.experience, at(1) + 4.6, 4.95, 405),
    hang(text.places.projects, workAt - 3.4, 4.7, 415),
    hang(text.places.skills, alleyEnd - 0.6, 4.7, 425),
  ];

  // ===== أبواب البيوت
  for (const [z, s, col, seed] of [
    [11.4, -1, "#2f9aa0", 400],
    [workAt - 6.5, 1, "#d9622b", 410],
    [workAt + 13.4, -1, "#2f62d8", 420],
    [workAt + 33.4, 1, "#2f9aa0", 400],
  ]) {
    const g = group([s * 2.86, 0, -z]);
    g.rotation.y = (-s * Math.PI) / 2;
    add(box(2.5, 3.5, 0.34), lime, [0, 1.75, 0], [0, 0, 0], g);
    later(z, async () => add(box(1.86, 2.98, 0.08), sm(await draw(() => T.doorTex(seed, col))), [0, 1.49, 0.2], [0, 0, 0], g));
  }

  // ===== رايات الخبرات
  const colors = ["#2f9aa0", "#d9622b", "#2f62d8"];
  for (let i = 0; i < 3; i++) {
    const stop = firstOf("experience") + i;
    const y = text.years[i];
    // نقطة التعليق فوق، فتنطوي اللوحة للأعلى لما تمر الكاميرا من تحتها
    const top = group([0, 4.5, -at(stop) - 1]);
    const g = group([0, -1.5, 0], top);
    later(at(stop), async () => {
      const tex = await draw(() => T.bannerTex(i, [y.year, y.sign[0], y.sign[1], colors[i]]));
      parts.hits.push({ mesh: add(plane(1.86, 2.98), sm(tex, { cut: 1, flat: 1, sway: 1 }), [0, 0, 0], [0, 0, 0], g), stop });
    });
    add(box(2.3, 0.06, 0.06), wood, [0, 1.5, 0], [0, 0, 0], g);
    parts.exhibits[stop] = top;
  }

  // ===== لقطات المشاريع معلقة على الحبال
  const loader = new THREE.TextureLoader();
  const peg = mat({ color: "#e2b67c" });
  const card = mat({ color: "#ffffff" });
  for (let i = 0; i < works.length; i++) {
    const stop = firstOf("projects") + i;
    const z = -at(stop) - 1;
    const top = group([0, 4.4, z]);
    const g = group([0, -1.38, 0], top);
    add(box(2.3, 2.62, 0.03), card, [0, 0, 0], [0, 0, 0], g);
    later(at(stop), async () => {
      const photo = loader.loadAsync(`/street/${works[i].id}.webp`).catch(() => null);
      add(plane(2.0, 0.3), sm(await draw(() => T.capTex(i, works[i].title)), { flat: 1 }), [0, -1.09, 0.022], [0, 0, 0], g);
      const map = await photo;
      if (map) {
        map.colorSpace = THREE.NoColorSpace;
        map.anisotropy = 8;
      }
      const m = add(plane(2.1, 2.1), mat(map ? { map, kind: KIND.print, flat: 1 } : { color: "#dfe6f5", flat: 1 }), [0, 0.15, 0.022], [0, 0, 0], g);
      parts.hits.push({ mesh: m, stop, open: true });
    });
    for (const x of [-0.9, 0.9]) add(box(0.07, 0.22, 0.09), peg, [x, 1.32, 0], [0, 0, 0], g);
    rope(V3(-3.1, 4.4, z), V3(3.1, 4.4, z), 0.1, 0);
    parts.exhibits[stop] = top;
    parts.sway.push(g);
  }

  // ===== المهارات: طائرات ورقية فوق الساحة
  const kiteGeo = new THREE.ShapeGeometry(new THREE.Shape([V2(0, 1.23), V2(0.95, 0.27), V2(0, -1.23), V2(-0.95, 0.27)]));
  const uv = kiteGeo.attributes.uv;
  const kp = kiteGeo.attributes.position;
  for (let k = 0; k < kp.count; k++) uv.setXY(k, kp.getX(k) / 2 + 0.5, kp.getY(k) / 2.5 + 0.5);
  const bow = new THREE.ShapeGeometry(new THREE.Shape([V2(-0.16, 0.08), V2(0.16, -0.08), V2(0.16, 0.08), V2(-0.16, -0.08)]));
  const tail = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => V3(Math.sin(k * 0.75) * 0.16 * (k / 8), -1.23 - k * 0.17, -k * 0.03)));
  const tailGeo = new THREE.TubeGeometry(tail, 40, 0.012, 5);
  for (let i = 0; i < TOOLS.length; i++) {
    const [name, x, y, z] = TOOLS[i];
    const g = group([x, y, -plazaAt - z]);
    g.scale.setScalar(1.6);
    g.userData = { x, y, z, phase: i * 1.7 };
    later(plazaAt, async () => add(kiteGeo, sm(await draw(() => T.kiteTex(i, name, TOOL_COLORS[i % 5]))), [0, 0, 0], [0, 0, 0], g));
    add(tailGeo, iron, [0, 0, 0], [0, 0, 0], g);
    for (let k = 1; k < 5; k++) {
      const q = tail.getPointAt(k / 4.4);
      add(bow, flagMats[(k + i) % 4], [q.x, q.y, q.z], [0, 0, 0.3], g);
    }
    parts.kites.push(g);
  }

  // ===== لوحة الطرق: روابط التواصل
  const post = group([0, 0, -contactAt - 0.7]);
  add(new THREE.CylinderGeometry(0.07, 0.09, 3.7, 8), wood, [0, 1.85, 0], [0, 0, 0], post);
  add(new THREE.SphereGeometry(0.13, 10, 8), mat({ color: "#f3b61f" }), [0, 3.78, 0], [0, 0, 0], post);
  for (let i = 0; i < HREFS.length; i++) {
    later(contactAt - 14, async () => {
      const tex = await draw(() => T.boardTex(i, text.boards[i], FLAGS[i]));
      const m = add(plane(2.15, 0.56), sm(tex, { cut: 1, flat: 1 }), [0.32, 3.3 - i * 0.62, 0.12], [0, 0, (i % 2 ? 1 : -1) * 0.035], post);
      parts.hits.push({ mesh: m, stop: LAST, href: HREFS[i] });
    });
  }
  parts.post = post;

  // ===== الباب الكبير
  const gate = group([0, 0, 0]);
  const hole = new THREE.Path();
  hole.moveTo(-1.25, 0);
  hole.lineTo(-1.25, 2.9);
  hole.absarc(0, 2.9, 1.25, Math.PI, 0, true);
  hole.lineTo(1.25, 0);
  const wall = new THREE.Shape([V2(-14, 0), V2(14, 0), V2(14, 16), V2(-14, 16)]);
  wall.holes.push(hole);
  const wallGeo = new THREE.ShapeGeometry(wall, 24);
  for (let k = 0, w = wallGeo.attributes; k < w.position.count; k++) w.uv.setXY(k, w.position.getX(k) / 16 + 0.5, w.position.getY(k) / 8);
  add(wallGeo, sm(await draw(T.gateTex)), [0, 0, 1], [0, 0, 0], gate);
  const frame = new THREE.Shape([V2(-1.75, 0), V2(1.75, 0), V2(1.75, 4.75), V2(-1.75, 4.75)]);
  frame.holes.push(hole);
  add(new THREE.ExtrudeGeometry(frame, { depth: 0.28, bevelEnabled: false, curveSegments: 24 }), lime, [0, 0, 1], [0, 0, 0], gate);
  const leafMat = sm(await draw(() => T.doorTex(200, "#a5652f")));
  parts.leaves = [-1, 1].map((s) => {
    const hinge = group([s * 1.25, 0, 0.95], gate);
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(-s * 1.25, 0);
    sh.lineTo(-s * 1.25, 4.15);
    for (let k = 1; k <= 12; k++) {
      const a = (Math.PI / 2) * (1 - k / 12);
      sh.lineTo(-s * 1.25 + s * Math.cos(a) * 1.25, 2.9 + Math.sin(a) * 1.25);
    }
    const geo = new THREE.ShapeGeometry(sh);
    for (let k = 0, g = geo.attributes; k < g.position.count; k++) {
      const x = g.position.getX(k);
      g.uv.setXY(k, (s < 0 ? 0 : 0.5) + (s < 0 ? x : 1.25 + x) / 2.5, g.position.getY(k) / 4.15);
    }
    add(geo, leafMat, [0, 0, 0], [0, 0, 0], hinge);
    return hinge;
  });
  add(box(3.1, 0.86, 0.09), sm(await draw(() => T.signTex(text.name, 300))), [0, 5.35, 1.32], [0, 0, -0.015], gate);
  for (const x of [-1.2, 1.2]) add(box(0.03, 0.5, 0.03), iron, [x, 5.98, 1.3], [0, 0, 0], gate);
  add(box(4.4, 0.16, 1.6), lime, [0, 0.02, 1.9], [0, 0, 0], gate);
  parts.gate = gate;

  // ===== نخل وأصص وفوانيس وصناديق
  const palmMat = sm(await draw(T.palmTex), { cut: 1, flat: 1 });
  const palm = (x, z, h, parent = scene) => add(plane(h * 0.775, h * 1.06), palmMat, [x, h * 0.53 - 0.05, z], [0, 0, 0], parent);
  parts.gatePalms = [palm(-5.1, 3.4, 6.4, gate), palm(6.5, 2.8, 7.2, gate)];
  for (const [x, z, h] of [
    [-9, 9, 7],
    [10, 12, 7.6],
    [-13, 20, 8],
    [14.5, 24, 7.4],
  ])
    palm(x, -plazaAt - z, h);

  const potMat = sm(await draw(T.potTex), { cut: 1, flat: 1 });
  const pot = (x, z, k) => add(plane(k * 0.667, k), potMat, [x, k * 0.48, -z], [0, x > 0 ? -0.35 : 0.35, 0]);
  pot(-2.35, 4.4, 1.5);
  pot(2.4, 7.4, 1.3);
  for (let i = 1; i < firstOf("skills"); i++) pot((stops[i].side < 0 ? 1 : -1) * 2.42, at(i) + 3.4, 1.35 + (i % 3) * 0.12);

  const lampMat = mat({ color: "#f7c948", glow: 1 });
  const lampGeo = new THREE.CylinderGeometry(0.13, 0.17, 0.36, 6);
  const hatGeo = new THREE.ConeGeometry(0.2, 0.17, 6);
  for (let k = 0; 8 + k * 7.4 < alleyEnd; k++) {
    shared.lamps.value = k;
    const s = k % 2 ? 1 : -1;
    const g = group([s * 2.75, 3.7, -8 - k * 7.4]);
    add(box(0.62, 0.05, 0.05), iron, [-s * 0.05, 0.38, 0], [0, 0, 0], g);
    add(lampGeo, lampMat, [-s * 0.3, 0.02, 0], [0, 0, 0], g);
    add(hatGeo, iron, [-s * 0.3, 0.29, 0], [0, 0, 0], g);
  }
  const crateMat = sm(await draw(T.crateTex));
  for (const [x, z, s] of [
    [-2.3, 12.4, 0.6],
    [2.35, workAt - 1.5, 0.64],
    [-2.35, workAt + 21, 0.6],
    [2.35, workAt + 41, 0.62],
  ]) {
    add(box(s, s, s), crateMat, [x, s / 2, -z], [0, 0.3, 0]);
    add(box(s * 0.7, s * 0.7, s * 0.7), crateMat, [x + 0.08, s * 1.35, -z - 0.05], [0, 0.7, 0]);
  }

  // ===== الاسم الكبير
  const name = group([0, 0, -9.2]);
  add(plane(6.2, 2.58), sm(await draw(() => T.nameTex(text.big)), { flat: 1, cut: 2 }), [0, 4.3, 0], [0, 0, 0], name);
  add(plane(2.9, 0.57), sm(await draw(() => T.subTex(text.role)), { cut: 1, flat: 1 }), [0, 2.87, 0.2], [0, 0, 0], name);
  parts.name = name;

  // ===== الزينة، ثم الحمام والجيران
  const place = { scene, gate, rope, later, draw, stopAt: at, plazaAt, contactAt };
  parts.sway.push(...(await buildDecor(place)));
  parts.life = createLife(scene, place);
  parts.hits.push(...parts.life.hits);

  // ===== الرموز المخفية
  parts.pieces = createPieces(scene, found, draw);
  for (const p of parts.pieces.list) {
    if (!p.root.visible) continue;
    later(at(SYMBOLS[p.k].stop) + 1, () => parts.pieces.make(p));
    parts.hits.push({ mesh: p.hit, piece: p.k });
  }

  // ===== هلال الليل
  const crescent = new THREE.Shape();
  crescent.absarc(0, 0, 1, Math.PI * 0.32, Math.PI * 1.68, false);
  crescent.absarc(0.62, 0, 0.93, Math.PI * 1.4, Math.PI * 0.6, true);
  parts.moon = add(new THREE.ShapeGeometry(crescent, 32), mat({ color: "#ffe9a8", glow: 1, flat: 1 }), [0, 0, 0], [0, 0, -0.5]);

  // ===== طيور
  const wing = new THREE.BufferGeometry().setFromPoints([
    V3(-0.42, 0.16, 0),
    V3(-0.2, 0.2, 0),
    V3(0, 0, 0),
    V3(0.2, 0.2, 0),
    V3(0.42, 0.16, 0),
    V3(0.2, 0.13, 0),
    V3(0, -0.05, 0),
    V3(-0.2, 0.13, 0),
  ]);
  wing.setIndex([0, 1, 7, 1, 2, 6, 1, 6, 7, 2, 3, 5, 2, 5, 6, 3, 4, 5]);
  wing.computeVertexNormals();
  wing.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(16), 2));
  parts.birds = Array.from({ length: 7 }, (_, k) => {
    const b = add(wing, iron, [-6 + k * 2.2, 0, 0]);
    b.userData = { x: -6 + k * 2.2 + r() * 2, y: 11 + r() * 5, z: 24 + r() * 14, phase: r() * 6 };
    return b;
  });
  return parts;
}
