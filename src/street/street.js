// حركة علي في الحارة: العجلة أو السحب يحدد إلى أين يمشي، والمسافة تحدد هل يمشي أو يركض
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { createCat } from "./cat";
import { setQuality } from "./draw";
import { KIND, mat, pipeline, shared } from "./gfx";
import { lang, LAST, stops } from "./route";
import { buildWorld } from "./world";

const { clamp, lerp, smoothstep, damp } = THREE.MathUtils;
const LEAD = 15; // أبعد نقطة قدام علي بالأمتار
const JUMP = 24; // أبعد من هذا: تنطوي الورقة وننتقل
const INTRO = 4.3;
const STEPS = 19; // رسومات البداية
const FONTS = ['400 40px "Patrick Hand"', '400 40px "Londrina Solid"', '900 40px "Londrina Solid"'];
const ARABIC = ['400 40px "Playpen Sans Arabic"', '400 40px "Lalezar"'];
// ألوان الملابس. القماش يُفتّح في الرسم، فتبدو قيمه هنا أغمق
const COLORS = { hair: "#33282a", shoes: "#2b2d33", lapel: "#102680", shirt: "#0a0b0e", tie: "#07080a", trousers: "#0c0d11" };
const CLOTH = ["jacket", "lapel", "shirt", "tie", "trousers"];

// منحنى يمر بكل المحطات بدون أن يتجاوزها
function curve(keys) {
  const at = (i) => keys[clamp(i, 0, keys.length - 1)];
  return (s) => {
    let i = 0;
    while (i < keys.length - 2 && s > keys[i + 1][0]) i++;
    const [a, b, p, n] = [at(i), at(i + 1), at(i - 1), at(i + 2)];
    const h = b[0] - a[0];
    const u = clamp((s - a[0]) / h, 0, 1);
    const u2 = u * u;
    const u3 = u2 * u;
    const slope = (d0, d1, w) => (d0 * d1 <= 0 ? 0 : Math.sign(d1) * Math.min(Math.abs(w), 3 * Math.abs(d0), 3 * Math.abs(d1)));
    return a.map((v, j) => {
      const d = b[j] - v;
      const m0 = i ? slope(d, ((v - p[j]) / (a[0] - p[0])) * h, ((b[j] - p[j]) / (b[0] - p[0])) * h) : 0;
      const m1 = i < keys.length - 2 ? slope(d, ((n[j] - b[j]) / (n[0] - b[0])) * h, ((n[j] - v) / (n[0] - a[0])) * h) : 0;
      return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1;
    });
  };
}

export async function createStreet(
  canvas,
  { signal, start, reduced, night, found, onFind, onProgress, onReady, onHeading, onArrive, onPage, onOpen, onStep, onCat, onWings, onFail },
) {
  const phone = Math.min(window.innerWidth, window.innerHeight) < 600;
  // الأجهزة الضعيفة تبدأ بدقة أقل
  const weak = (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 2;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.autoClear = false;
  setQuality(weak ? 0.4 : phone ? 0.5 : 0.75);
  let dead = false;
  const cleanup = [() => renderer.dispose()];
  const dispose = () => {
    dead = true;
    renderer.setAnimationLoop(null);
    cleanup.forEach((f) => f());
  };
  signal.addEventListener("abort", dispose);
  const listen = (el, type, fn, opt) => {
    el.addEventListener(type, fn, opt);
    cleanup.push(() => el.removeEventListener(type, fn, opt));
  };
  listen(canvas, "webglcontextlost", () => !dead && onFail());

  const st = {
    s: stops[start].at,
    v: 0,
    goal: stops[start].at,
    i: start,
    input: 0,
    dir: 1,
    yaw: 0,
    phase: 0,
    bloom: 0,
    intro: start || reduced ? INTRO : 0,
    hold: true,
    there: false,
    page: 0,
    time: 0,
    night: night ? 1 : 0,
    dusk: night ? 1 : 0,
    trick: null,
  };

  let done = 0;
  let steps = STEPS;
  const tick = async () => {
    if (st.hold) onProgress(Math.min(98, (++done / steps) * 100));
    await new Promise((res) => setTimeout(res));
    if (dead) throw new Error("disposed");
  };

  const model = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/street/ali.glb");
  model.catch(() => {});
  await Promise.all(FONTS.map((f) => document.fonts.load(f)));
  if (lang === "ar") await Promise.all(ARABIC.map((f) => document.fonts.load(f, "علي")));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const world = await buildWorld(scene, tick, found);
  steps = done + world.near(stops[start].at).length;
  await world.ensure(stops[start].at);

  // ===== علي
  const gltf = await model;
  const hero = new THREE.Group().add(gltf.scene);
  scene.add(hero);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const name = o.material.name;
    const map = o.material.map || undefined;
    if (map) map.colorSpace = THREE.NoColorSpace;
    const face = name === "skin" || name === "eyes";
    o.material = mat({
      map,
      color: COLORS[name] || "#fff",
      kind: face ? KIND.skin : CLOTH.includes(name) ? KIND.cloth : name === "hair" ? KIND.hair : 0,
      paint: 1,
      ...(face ? { id: 0.5 } : {}),
    });
  });
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const act = {};
  for (const clip of gltf.animations) {
    act[clip.name] = mixer.clipAction(clip);
    act[clip.name].play();
    act[clip.name].weight = 0;
  }
  const heroBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.9, 0.5));
  heroBox.position.y = 0.95;
  heroBox.visible = false;
  hero.add(heroBox);
  const cat = createCat(scene);
  if (found.length === world.pieces.list.length) cat.dress();
  world.hits.push({ mesh: heroBox, hero: true }, { mesh: cat.proxy, cat: true });
  // آثار الأقدام
  const printGeo = new THREE.CircleGeometry(0.075, 14);
  const printMat = mat({ color: "#2f62d8", paint: 1, flat: 1 });
  const feet = Array.from({ length: 20 }, () => {
    const m = new THREE.Mesh(printGeo, printMat);
    m.rotation.x = -Math.PI / 2;
    m.visible = false;
    m.userData.age = 99;
    scene.add(m);
    return m;
  });
  let foot = 0;

  // ===== فرشاة المؤشر
  const pad = document.createElement("canvas");
  const ink = pad.getContext("2d");
  const brushTex = new THREE.CanvasTexture(pad);
  brushTex.colorSpace = THREE.NoColorSpace;
  brushTex.generateMipmaps = false;
  brushTex.minFilter = THREE.LinearFilter;
  let trail = [];
  const pipe = pipeline(renderer, brushTex);
  cleanup.push(
    () => pipe.dispose(),
    () => brushTex.dispose(),
  );

  // ===== الكاميرا تتبدّل بين الشاشة العريضة والطولية
  let W = 1;
  let H = 1;
  let ratio = Math.min(window.devicePixelRatio || 1, weak ? 1 : phone ? 2 : 1.5);
  let track;
  let shift = 0;
  let cover = 0; // كم تغطي البطاقة من أسفل الشاشة
  const V = new THREE.Vector3();
  const lift = { zoom: 1, up: 0 };
  const layout = () => {
    const nar = 1 - smoothstep(W / H, 0.7, 1.25);
    const m = (a, b) => lerp(a, b, nar);
    shift = m(0, H < 660 ? 0.4 : 0.34);
    world.name.scale.setScalar(m(1, 0.74));
    world.name.position.y = m(0, 0.72);
    world.post.position.x = m(1.05, 0.36);
    world.post.scale.setScalar(m(1, 0.8));
    // كل لوحة قسم في الجهة الفاضية بجانب آخر راية قبلها
    world.signs.forEach((g, i) => {
      g.position.x = i < 2 ? m(0.68, 1.68) : m(-0.68, -1.8);
      g.scale.setScalar(m(1, i < 2 ? 0.74 : 0.6));
    });
    world.pieces.place(nar);
    for (const k of world.kites) {
      const { x, y } = k.userData;
      k.position.x = x * m(1, 0.52);
      k.userData.home = y * m(1.05, 1.34);
    }
    // [المسافة، علي س، كاميرا س، ارتفاعها، بعدها، النظر س، النظر ص، بؤرة س ص ع، المدى، الزاوية]
    track = curve(
      stops.map(({ place, at, side }, i) => {
        if (place === "home") return [at, m(0.12, 0.05), 0, 2.1, 6.3, 0, m(2.1, 2.3), 0, 2.9, -8.4, 3, m(45, 60)];
        if (place === "skills") return [at, m(1.7, 0.5), 0, 1.75, m(6.6, 7), 0, m(3.3, 4.2), 0, 7, -at - 13, 13, m(56, 66)];
        if (place === "contact") return [at, m(-0.75, -0.62), 0, 1.95, m(5.6, 6.2), 0, m(1.75, 1.9), m(0.4, 0.1), 2, -at - 0.6, 2.9, m(42, 55)];
        const x = side * m(1.42, 0.42);
        const g = world.exhibits[i];
        g.position.x = x;
        g.rotation.y = -side * m(0.2, 0.05);
        return [at, -side * m(1.05, 0.72), -side * m(0.1, 0), 2.2, m(5.9, 6.4), 0, m(1.95, 2), x, 2.9, -at - 1, 2.5, m(42, 56)];
      }),
    );
  };
  const resize = () => {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    cam.aspect = W / H;
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    pipe.resize(W, H, ratio);
    pad.width = 256;
    pad.height = Math.max(64, Math.round((256 * H) / W));
    brushTex.dispose();
    layout();
  };
  resize();
  const ro = new ResizeObserver(() => (canvas.clientWidth !== W || canvas.clientHeight !== H) && resize());
  ro.observe(canvas);
  cleanup.push(() => ro.disconnect());

  // ===== الحركة
  const FIRST = stops[0].at;
  const END = stops[LAST].at;

  const face = (i) => {
    const { place, side } = stops[i];
    if (place === "home") return -0.05;
    if (place === "skills") return -0.45;
    return place === "contact" ? 0.12 : side * 0.8;
  };
  st.yaw = face(start);

  const head = (i) => {
    st.i = i;
    st.goal = stops[i].at;
    st.input = 0;
    onHeading(i);
  };
  const leave = () => {
    if (!st.there) return;
    st.there = false;
    onArrive(-1);
  };
  const go = (i) => {
    if (i < 0 || i > LAST || st.hold || st.page) return;
    const far = Math.abs(stops[i].at - st.s);
    if (far < 0.01) return head(i);
    leave();
    if (!reduced && far <= JUMP) return head(i);
    // ورقة جديدة: تنغلق على الشاشة ثم تنشق على المكان الجديد
    st.page = 1;
    onPage(true);
    const shut = new Promise((res) => setTimeout(res, 560));
    Promise.all([shut, world.ensure(stops[i].at)]).then(() => {
      if (dead) return;
      const d = Math.sign(stops[i].at - st.s);
      st.s = stops[i].at - (reduced ? 0 : d * 4);
      st.v = reduced ? 0 : d * 2.2;
      st.yaw = reduced ? face(i) : d > 0 ? Math.PI : 0;
      st.bloom = 0;
      feet.forEach((f) => (f.userData.age = 99));
      head(i);
      st.page = 0;
      setTimeout(() => !dead && onPage(false), 60);
    }, onFail);
  };
  const walk = (m) => {
    if (st.hold || st.page || !m) return;
    if (reduced) {
      if (performance.now() - st.input > 700) {
        st.input = performance.now();
        go(st.i + Math.sign(m));
        st.input = performance.now();
      }
      return;
    }
    const goal = clamp(st.goal + m, Math.max(FIRST, st.s - LEAD), Math.min(END, st.s + LEAD));
    if (Math.abs(goal - st.goal) < 1e-4) return;
    st.goal = goal;
    st.dir = Math.sign(m);
    st.input = performance.now();
    leave();
  };
  // لما تتوقف العجلة، يكمل علي إلى أقرب محطة في اتجاهه
  const settle = () => {
    const near =
      st.dir > 0
        ? stops.findIndex((x) => x.at >= st.goal - 0.9 && x.at > st.s + 0.05)
        : stops.findLastIndex((x) => x.at <= st.goal + 0.9 && x.at < st.s - 0.05);
    head(near < 0 ? (st.dir > 0 ? LAST : 0) : near);
  };

  // ===== المؤشر: يلوّن ما يمر عليه، ويضغط على اللوحات
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let pointer = null;
  let jumps = false;
  const pick = (x, y) => {
    ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    ray.setFromCamera(ndc, cam);
    const all = ray
      .intersectObjects(
        world.hits.map((h) => h.mesh),
        false,
      )
      .map((x) => ({ ...world.hits.find((h) => h.mesh === x.object), far: x.distance }));
    // الرمز المخفي له الأولوية، حتى لو كان خلف شيء آخر
    const piece = all.find((h) => h.piece !== undefined && h.far < 20 && !world.pieces.list[h.piece].pop);
    if (piece) return piece;
    const hit = all.find((h) => h.piece === undefined);
    return hit && hit.far < 16 ? hit : null;
  };
  listen(window, "pointermove", (e) => {
    pointer = e.pointerType === "mouse" ? [e.clientX, e.clientY] : null;
    if (!reduced && !st.hold) trail.push([e.clientX / W, e.clientY / H, st.time]);
  });
  listen(window, "pointerdown", () => trail.push(null));
  listen(canvas, "click", (e) => {
    if (st.hold || st.page) return;
    const hit = pick(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.piece !== undefined) return void (world.pieces.collect(hit.piece) && onFind(hit.piece));
    if (hit.greet) {
      hit.greet();
      if (!reduced && st.there && !st.trick) st.trick = { name: "wave", t: 0, landed: false };
      return;
    }
    if (hit.scare) return void (reduced || hit.scare());
    if (hit.cat) {
      cat.pet();
      return onCat();
    }
    if (hit.hero) {
      if (reduced || !st.there || st.trick) return;
      jumps = !jumps || stops[st.i].place === "home" || stops[st.i].place === "contact";
      st.trick = { name: jumps ? "jump" : "wave", t: 0, landed: false };
      return;
    }
    if (hit.stop !== st.i || !st.there) return go(hit.stop);
    if (hit.href) window.open(hit.href, hit.href.startsWith("http") ? "_blank" : "_self", "noopener");
    else if (hit.open) onOpen(hit.stop);
  });
  const paintBrush = () => {
    if (!trail.length) return;
    trail = trail.filter((p, k) => (p ? st.time - p[2] < 2.4 : k && trail[k + 1]));
    ink.fillStyle = "#000";
    ink.fillRect(0, 0, pad.width, pad.height);
    ink.lineCap = "round";
    ink.lineWidth = Math.max(16, 256 * (62 / W));
    for (let k = 1; k < trail.length; k++) {
      const a = trail[k - 1];
      const b = trail[k];
      if (!a || !b) continue;
      const g = Math.round(255 * (1 - smoothstep(st.time - b[2], 0.9, 2.4)));
      ink.strokeStyle = `rgb(${g},${g},${g})`;
      ink.beginPath();
      ink.moveTo(a[0] * pad.width, a[1] * pad.height);
      ink.lineTo(b[0] * pad.width, b[1] * pad.height);
      ink.stroke();
    }
    brushTex.needsUpdate = true;
  };

  // ===== كل إطار
  const move = (dt) => {
    if (st.input && !reduced && performance.now() - st.input > 230) settle();
    const d = st.goal - st.s;
    const dist = Math.abs(d);
    const pace = 2.35 + clamp((dist - 5.5) / 7, 0, 1) * 4.9;
    const want = Math.sign(d) * Math.min(pace, Math.sqrt(7 * dist), dist * 9);
    st.v += clamp(want - st.v, -10 * dt, 10 * dt);
    if (dist < 0.02 && Math.abs(st.v) < 0.4) {
      st.v = 0;
      st.s = st.goal;
    } else st.s += st.v * dt;
    if (!st.input && !st.page && !st.there && Math.abs(st.goal - st.s) < 0.7 && st.intro >= INTRO) {
      st.there = true;
      onArrive(st.i);
    }
  };

  const pose = (dt, k) => {
    const v = Math.abs(st.v);
    const mv = smoothstep(v, 0.12, 0.8);
    const run = smoothstep(v, 2.7, 4.4);
    const old = Math.floor(st.phase * 2);
    st.phase += (v * dt) / lerp(1.42, 2.2 + v * 0.17, run);
    const z = -st.s;
    const dx = (track(st.s + 0.2 * Math.sign(st.v || 1))[1] - k[1]) / 0.2;
    const aim = mv > 0.3 ? (st.v > 0 ? Math.PI - Math.atan(dx) : Math.atan(dx)) : face(st.i);
    const turn = Math.atan2(Math.sin(aim - st.yaw), Math.cos(aim - st.yaw));
    st.yaw += turn * (1 - Math.exp(-dt * 8));
    hero.position.set(k[1], 0, z);
    hero.rotation.y = st.yaw;
    if (Math.floor(st.phase * 2) !== old) {
      const f = feet[foot++ % feet.length];
      f.position.set(k[1] + (foot % 2 ? 0.1 : -0.1), 0.012, z + Math.sign(st.v) * 0.3);
      f.userData.age = 0;
      if (v > 0.4) onStep(run > 0.5);
    }
    const place = stops[st.i].place;
    const wave = place === "home" || place === "contact" ? 1 : 0;
    const w = { run: mv * run, walk: mv * (1 - run), wave: (1 - mv) * wave, idle: (1 - mv) * (1 - wave) };
    const trick = st.trick;
    if (trick) {
      trick.t += dt;
      const long = trick.name === "jump" ? act.jump.getClip().duration : 2.2;
      if (trick.name === "jump" && !trick.landed && trick.t > long * 0.75) {
        trick.landed = true;
        onStep(true);
      }
      if (trick.t >= long || mv > 0.2) st.trick = null;
    }
    for (const n in act) {
      const len = act[n].getClip().duration;
      const on = st.trick ? n === st.trick.name : w[n];
      act[n].weight = damp(act[n].weight, on ? (st.trick ? 1 : w[n]) : 0, 12, dt);
      if (n === "jump") act[n].time = Math.min(st.trick?.t ?? len, len - 0.001);
      else act[n].time = n === "walk" || n === "run" ? (((st.phase % 1) + 1) % 1) * len : st.time % len;
    }
    mixer.update(0);
    // القطة بجانب علي من جهة الوسط، وخلفه لما يمشي
    const { side } = stops[st.i];
    // في الشاشة العريضة تجلس في الجهة الخارجية، بعيداً عن أزرار التنقل
    const by = W < H ? (side || 1) * 0.5 : side ? -side * 0.74 : place === "contact" ? 1.95 : 0.86;
    cat.update(dt, st.time, k[1] + by, z + 0.35 + mv * 0.25);
  };

  const shoot = (dt, k) => {
    const [, , cx, cy, away, lx, ly, fx, fy, fz, r, fov] = k;
    const v = Math.abs(st.v);
    st.bloom = damp(st.bloom, st.there ? 1 : 0.5, st.there ? 2.4 : 4, dt);
    const cz = -st.s + away + smoothstep(v, 2, 7) * 0.9;
    cam.fov = fov + smoothstep(v, 3, 7) * 5;
    let rad = r * lerp(0.35, 1, st.bloom);
    shared.focus.value.set(fx, fy, fz);
    const px = pointer && !reduced ? (pointer[0] / W - 0.5) * 0.22 : 0;
    cam.position.set(cx + px, cy, cz);
    const at = [lx + px * 0.3, ly, cz - 10];
    let far = 1;
    world.gate.visible = st.intro < INTRO;
    if (world.gate.visible) {
      const e = clamp(st.intro / INTRO, 0, 1);
      const q = e * e * (3 - 2 * e);
      const open = smoothstep(e, 0.24, 0.6);
      const out = shift ? 17 : 14.2;
      cam.position.z = lerp(out, cz, q);
      cam.position.y = lerp(2.95, cy, q);
      at[1] = lerp(3.05, ly, q);
      at[2] = cam.position.z - 10;
      world.leaves[0].rotation.y = open * 1.75;
      world.leaves[1].rotation.y = -open * 1.75;
      world.gate.visible = cam.position.z > 1.05;
      const inside = smoothstep(e, 0.55, 0.85);
      shared.focus.value.lerpVectors(new THREE.Vector3(0, 2.3, 1.2), new THREE.Vector3(fx, fy, fz), inside);
      rad = inside > 0 ? lerp(1.6, rad, inside) : smoothstep(e, 0.02, 0.3) * 2.3 - 0.6;
    }
    const inner = Math.max(rad, 0.01);
    shared.rad.value.set(inner, Math.max(inner + 0.01, rad + clamp(rad + 1, 0.3, 2.4)));
    if (rad < 0) shared.focus.value.y = -99;
    cam.up.set(0, 1, 0);
    cam.lookAt(...at);
    cam.updateProjectionMatrix();
    let up = shift;
    if (shift && cover) {
      // الجوال: نرفع المشهد حتى تظهر قدما علي فوق البطاقة، ونبعده قليلاً لو ضاق المكان
      const { place } = stops[st.i];
      const ndc = (y, z) => V.set(cam.position.x, y, z).project(cam).y;
      const feet = ndc(-0.06, -st.s + 0.1);
      const top = place === "home" ? ndc(4.75, -9.2) : place === "contact" ? ndc(3.3, -st.s - 0.7) : place === "skills" ? feet + 1 : ndc(4.5, -st.s - 1);
      const floor = -1 + (2 * cover) / H + 0.05;
      const zoom = clamp((0.93 - floor) / (top - feet), place === "home" ? 0.56 : 0.7, 1);
      lift.zoom = damp(lift.zoom, zoom, reduced ? 99 : 3.5, dt);
      lift.up = damp(lift.up || shift, clamp(floor - feet * zoom, 0, 1), reduced ? 99 : 3.5, dt);
      up = lift.up;
      const e = cam.projectionMatrix.elements;
      const mix = world.gate.visible ? smoothstep(st.intro / INTRO, 0.5, 1) : 1;
      e[0] *= lerp(1, lift.zoom, mix);
      e[5] *= lerp(1, lift.zoom, mix);
    }
    cam.projectionMatrix.elements[9] -= up * (world.gate.visible ? 0.5 : 1);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    if (stops[st.i].place === "skills" || stops[st.i].place === "contact") far = 1.7;
    st.far = damp(st.far ?? far, far, 2, dt);
    pipe.u.far.value.set(11 * st.far, 42 * st.far);
  };

  const live = (dt) => {
    const t = st.time;
    shared.t.value = t;
    st.dusk = reduced ? st.night : st.dusk + clamp(st.night - st.dusk, -dt / 1.4, dt / 1.4);
    shared.night.value = st.dusk;
    world.moon.visible = st.dusk > 0.3;
    const open = smoothstep(-cam.position.z, stops[LAST - 2].at + 1, stops[LAST - 1].at - 6);
    world.moon.position.set(lerp(1.5, -15, open), cam.position.y + lerp(22, 25, open), cam.position.z - 60);
    world.moon.scale.setScalar(lerp(1.7, 3, open));
    pipe.u.boil.value = reduced ? 0 : (Math.floor(t * 7) % 4) * 0.37;
    world.sway.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.014 + (i % 2 ? 0.02 : -0.02)));
    for (const k of world.kites) {
      const p = k.userData.phase;
      // ترتفع لما يمر علي من تحتها، فلا تتدلى ذيولها أمام اللوحة
      const over = 1 - smoothstep(cam.position.z - k.position.z, 5, 11);
      k.position.y = k.userData.home + Math.sin(t * 0.8 + p) * 0.24 + over * 7;
      k.rotation.set(-0.12, Math.sin(p) * 0.2, Math.sin(t * 0.7 + p) * 0.12);
    }
    for (const g of world.exhibits) {
      if (g) g.rotation.x = -1.65 * (1 - smoothstep(cam.position.z - g.position.z, 2.4, 4.6));
    }
    for (const b of world.birds) {
      const u = b.userData;
      b.visible = st.dusk < 0.5;
      b.position.set(((u.x + t * 0.9 + 20) % 40) - 20, u.y + Math.sin(t * 0.6 + u.phase) * 0.4, -st.s - u.z);
      b.scale.y = 0.6 + Math.sin(t * 9 + u.phase) * 0.7;
    }
    for (const f of feet) {
      const a = (f.userData.age += dt);
      f.visible = a < 5;
      const c = Math.min(1, a * 9) * (1 - smoothstep(a, 2.5, 5)) + 0.001;
      f.scale.set(0.75 * c, 1.75 * c, 1);
    }
    world.name.visible = cam.position.z > -8.6;
    const sign = world.signs[0];
    sign.userData.up = damp(sign.userData.up ?? 1, st.s > 12.8 ? 0 : 1, 5, dt);
    sign.position.y = 4.95 + sign.userData.up * 5;
    sign.rotation.z = Math.sin(t * 1.3) * 0.012;
    sign.visible = sign.userData.up < 0.97;
    if (pointer) canvas.style.cursor = !st.hold && pick(...pointer) ? "pointer" : "";
  };

  // لو الجهاز بطيء نقلل الدقة خطوة خطوة
  let slow = 0;
  let before = 0;
  let count = 0;
  const watch = (ms) => {
    // توقف واحد طويل لا يعني أن الجهاز بطيء، لكن توقفين متتاليين نعم
    const lone = ms > 200 && before < 100;
    before = ms;
    if (lone || ms > 1500) return;
    slow += ms;
    if (++count < 45) return;
    if (slow / count > 23 && ratio > 0.6 && !api.locked) {
      ratio = Math.max(0.55, ratio * 0.8);
      resize();
    }
    slow = count = 0;
  };

  let last = 0;
  let paused = false;
  const frame = (now) => {
    const ms = now - last;
    if (paused && ms < 400) return;
    last = now;
    // الوقت الفعلي، حتى لا تصير الحركة بطيئة على الأجهزة الضعيفة
    const dt = Math.min(0.1, ms / 1000);
    if (!st.hold && !paused && st.intro < INTRO) st.intro += clamp(ms / 1000 - dt, 0, 0.3);
    if (!st.hold && !paused) watch(ms);
    // ورقة مفتوحة فوق الحارة: كل شيء واقف خلفها
    step(paused ? 0 : reduced ? 0.05 : dt);
  };
  const step = (dt) => {
    st.time = reduced ? 1.2 : st.time + dt;
    if (!st.hold) {
      if (st.intro < INTRO) st.intro += dt;
      if (!st.page) move(dt);
    }
    const k = track(st.s);
    pose(dt, k);
    shoot(dt, k);
    live(dt);
    if (world.life.update(dt, st.time, hero.position, Math.abs(st.v), reduced)) onWings();
    world.pieces.update(dt, st.time, cam);
    paintBrush();
    pipe.render(scene, cam);
  };

  const api = {
    go,
    walk,
    state: st,
    step,
    begin() {
      st.hold = false;
    },
    setCover(px) {
      cover = px;
    },
    pause(on) {
      paused = on;
    },
    setNight(on) {
      st.night = on ? 1 : 0;
    },
    // اكتملت الرموز: قصاصات، وعلي يقفز، والقطة تلبس ربطة
    celebrate() {
      cat.dress();
      if (reduced) return;
      world.pieces.celebrate();
      cat.pet();
      if (st.there) st.trick = { name: "jump", t: 0, landed: false };
    },
    next: (d) => go(st.i + d),
  };
  // للتصوير فقط: صورة المشاركة ولقطات الفحص
  if (import.meta.env.DEV) {
    api.where = (k) => {
      const v = world.pieces.list[k].root.getWorldPosition(new THREE.Vector3()).project(cam);
      return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
    };
    api.shot = ({ yaw = 0, from, to, fov = 38, colour }) => {
      hero.rotation.y = yaw;
      const p = hero.position;
      cam.position.set(p.x + from[0], from[1], p.z + from[2]);
      cam.lookAt(p.x + to[0], to[1], p.z + to[2]);
      cam.fov = fov;
      cam.updateProjectionMatrix();
      if (colour) shared.rad.value.set(colour, colour + 2.4);
      pipe.render(scene, cam);
    };
  }
  if (dead) throw new Error("disposed");
  step(0.016);
  await new Promise((res) => setTimeout(res, 30));
  renderer.setAnimationLoop(frame);
  onProgress(100);
  onReady();
  // باقي الحارة يُرسم وعلي يمشي
  (async () => {
    while (!dead && (await world.next(st.s))) await new Promise((res) => setTimeout(res, 60));
  })().catch(() => {});
  return api;
}
