// محرك الرسم: المشهد يُحفظ في ثلاث طبقات (لون، عمق، حبر) ثم يُجمع كرسمة قلم على ورق
import * as THREE from "three";

// خصلات الشعر: خلايا متداخلة، يرجع بُعد أقرب خصلة والتي تليها
const CURLS = /* glsl */ `
vec3 h3(vec3 p) { p = fract(p * vec3(.1031, .103, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
vec4 curls(vec3 p) {
  p *= vec3(3.3, 3.6, 3.3);
  vec3 i = floor(p), f = fract(p), at = vec3(0.);
  float a = 9., b = 9.;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) {
    vec3 g = vec3(x, y, z), r = g + .15 + .7 * h3(i + g + 40.) - f;
    float d = length(r);
    if (d < a) { b = a; a = d; at = r; } else b = min(b, d);
  }
  return vec4(a, b, at.xy);
}`;

const VERT = /* glsl */ `
${CURLS}
out vec3 vP; uniform float kind;
#include <common>
#include <skinning_pars_vertex>
out vec2 vU; out vec3 vN; out vec3 vW; out float vD; uniform vec2 rep; uniform float sway, t;
void main() {
  vU = uv * rep;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  vN = normalize(normalMatrix * objectNormal);
  #include <begin_vertex>
  vP = position;
  if (kind > 3.5) transformed += normal * (.52 - curls(position).x) * .17 * smoothstep(-.35, .1, position.y);
  #include <skinning_vertex>
  transformed.z += sway * sin(t * 2. + position.x * 3. + position.y * 2.) * .05;
  vW = (modelMatrix * vec4(transformed, 1.)).xyz;
  vec4 m = modelViewMatrix * vec4(transformed, 1.);
  vD = -m.z;
  gl_Position = projectionMatrix * m;
}`;

const FRAG = /* glsl */ `
precision highp float;
${CURLS}
in vec3 vP;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN; layout(location=2) out vec4 oI;
in vec2 vU; in vec3 vN; in vec3 vW; in float vD;
uniform sampler2D ink, map; uniform vec3 col, focus, L; uniform vec2 rad;
uniform float useInk, useMap, paint, id, kind, cut, flat_, dark, glow, night, lamps, t;
// ضوء أقرب فانوسين في الحارة
float lamp(vec3 n) {
  float q = (-vW.z - 8.) / 7.4, l = 0.;
  for (int i = 0; i < 2; i++) {
    float k = floor(q) + float(i);
    if (k < 0. || k > lamps) continue;
    vec3 d = vec3((mod(k, 2.) * 2. - 1.) * 2.4, 3.6, -8. - k * 7.4) - vW;
    float f = 1. + .05 * sin(t * 5. + k * 2.) * sin(t * 3.1 + k);
    l += f * mix(.45 + .55 * max(dot(n, normalize(d)), 0.), 1., flat_ * .6) / (1. + dot(d, d) * .085);
  }
  return l;
}
void main() {
  vec4 m = useMap > .5 ? texture(map, vU) : vec4(1.);
  if (cut > .5 && m.a < .5) discard;
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
  vec3 c = m.rgb * col;
  float k = useInk > .5 ? 1. - texture(ink, vU).r : 0.;
  if (cut > 1.5 && k < .07 && min(c.r, c.b) > .97) discard;
  // التلوين ينتشر حول نقطة الاهتمام
  float pa = max(paint, 1. - smoothstep(rad.x, rad.y, distance(vW, focus)));
  float lum = dot(c, vec3(.3, .59, .11));
  if (kind > .5) {
    float e = length(vec2(dFdx(lum), dFdy(lum)));
    if (kind < 1.5) { // لقطة موقع: رصاص من بعيد، وبألوانها الحقيقية من قريب
      float far = 1. - smoothstep(.35, .75, pa);
      k = max(smoothstep(.03, .16, e) * .8, smoothstep(.5, .06, lum) * .2) * far;
    } else if (kind < 2.5) { // القماش
      c = min(c * vec3(2.5, 2.6, 2.3) + .03, 1.);
      k = smoothstep(.05, .2, e) * .55;
    } else if (kind > 3.5) { // الشعر: خصلات بدون حبر كثيف
      float up = n.y * .5 + .5;
      k = smoothstep(.6, .2, up) * .6;
      c *= mix(.85, 1.5, smoothstep(.72, .98, up));
      // خطوط بين الخصلات ولمعة على كل واحدة، تبان من بعيد
      vec4 q = curls(vP);
      float gap = smoothstep(.2, .04, q.y - q.x);
      k = max(k * .7, gap);
      c *= mix(1.15, .5, gap) + 1.7 * smoothstep(.34, .1, length(q.zw + vec2(.12, .2))) * smoothstep(.35, .7, up);
      n = normalize(n + vec3(0., 0., 3.));
    } else { // البشرة
      c = min(pow(c, vec3(.72)) * 1.12, 1.);
      k = max(smoothstep(.05, .2, e) * .7, smoothstep(.3, .1, lum) * .9);
      n = vec3(0., 0., 1.);
    }
  }
  float s = mix(dot(n, L) * .5 + .5, 1., flat_), light = s;
  if (night > 0.) {
    // الشبابيك المضاءة محفوظة في شفافية رسمة البيت
    float on = max(glow, useMap * step(cut, .5) * step(kind, .5) * smoothstep(.85, .6, m.a)) * night;
    c = mix(c, vec3(1., .82, .4), on * .85);
    pa = max(pa, on);
    light = mix(s, max(smoothstep(.42, .72, lamp(n)), on), night);
    s = mix(s, 1., on);
  }
  oC = vec4(c * mix(.62, 1.06, s), kind > .5 && kind < 1.5 ? 2. + pa : pa);
  oN = vec4(n * .5 + .5, vD);
  oI = vec4(max(k, dark), light, id, kind > 2.5 ? .75 : 1.);
}`;

const NOISE = /* glsl */ `
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p) { return ns(p) * .5 + ns(p * 2.1 + 7.) * .27 + ns(p * 4.3 + 3.) * .15 + ns(p * 9.1) * .08; }`;

const SCREEN = /* glsl */ `out vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// ملمس الورق والقلم ثابت، فيُحسب مرة واحدة لكل مقاس شاشة
const BAKE = /* glsl */ `
precision highp float;
layout(location=0) out vec4 a; layout(location=1) out vec4 b;
in vec2 v; uniform vec2 res; ${NOISE}
void main() {
  vec2 P = v * res;
  float th = dot(P, vec2(-.57, .82));
  a = vec4((vec2(fb(P * .016), fb(P * .016 + 40.)) - .5) * 4.6, (vec2(fb(P * .013 + 80.), fb(P * .013 + 120.)) - .5) * 7.);
  b.x = fb(P * .011) * .75 + fb(vec2(dot(P, vec2(.8, .6)) * .012, dot(P, vec2(-.6, .8)) * .16)) * .6;
  b.y = .62 + .38 * smoothstep(.2, .72, ns(vec2(dot(P, vec2(.82, .57)) * .035, th * .55)) + .22 * ns(P * .8));
  b.z = abs(fract((th + ns(P * .03) * 7.) * .17) - .5);
  b.w = .985 - .028 * fb(P * .006) - .03 * (ns(P * 1.7) - .5) - .022 * smoothstep(.45, .75, fb(P * vec2(.004, .009) + 3.));
}`;

const COMP = /* glsl */ `
precision highp float;
out vec4 frag; in vec2 v;
uniform sampler2D c, n, k, a, b, brush; uniform vec2 px, res, far; uniform float boil, night; ${NOISE}
float D(vec2 u) { return texture(k, u).a < .5 ? 400. : texture(n, u).a; }
float edge(vec2 u, float w) {
  vec2 o = px * w, q = vec2(-o.x, o.y);
  vec4 a1 = texture(n, u + o), b1 = texture(n, u - o), e1 = texture(n, u + q), g1 = texture(n, u - q);
  vec4 a2 = texture(k, u + o), b2 = texture(k, u - o), e2 = texture(k, u + q), g2 = texture(k, u - q);
  float zd = D(u);
  float nn = length(a1.xyz - b1.xyz) + length(e1.xyz - g1.xyz);
  float A = a2.a < .5 ? 400. : a1.a, B = b2.a < .5 ? 400. : b1.a, E = e2.a < .5 ? 400. : e1.a, G = g2.a < .5 ? 400. : g1.a;
  float dd = (abs(A + B - 2. * zd) + abs(E + G - 2. * zd)) / zd;
  float ii = abs(a2.b - b2.b) + abs(e2.b - g2.b);
  return max(max(smoothstep(.32, .75, nn), smoothstep(.03, .09, dd)), smoothstep(.004, .012, ii));
}
void main() {
  vec2 P = v * res; float sc = 1. / (px.x * res.x);
  vec4 a0 = texture(a, v), b0 = texture(b, v);
  // الوجه واللقطات تبقى مستقيمة وواضحة
  float g0 = texture(k, v).a, print = max(step(1.5, texture(c, v).a), step(.6, g0) * step(g0, .9));
  vec2 wob = a0.xy + (vec2(ns(P * .09 + boil * 5.), ns(P * .09 + 9. + boil * 3.)) - .5) * 1.5;
  vec2 u1 = v + wob * (1. - print) / res, u2 = v + a0.zw * (1. - print) / res;
  float e = max(edge(v + wob / res, sc * .8), edge(u2, sc * .4) * .45);
  vec4 K = texture(k, u1), C = texture(c, u2);
  float d = D(u1), fog = smoothstep(far.x, far.y, d);
  e *= 1. - smoothstep(85., 120., d);
  float grain = .72 + .42 * ns(P * .9);
  float inkv = max(e, K.r * .92) * grain * (1. - fog * .86);
  float ph = step(1.5, C.a), pa = ph > .5 ? C.a - 2. : C.a;
  // فرشاة الزائر تلوّن ما يمر عليه المؤشر
  pa = max(pa, texture(brush, v).r * 1.15 * step(.5, K.a) * (1. - fog));
  pa = smoothstep(b0.x - .02, b0.x + .16, min(pa, 1.) * 1.5) * step(.5, texture(k, u2).a);
  float solid = ph * smoothstep(.4, .8, C.a - 2.);
  float pencil = mix(b0.y, 1., .18 + .82 * solid);
  float lit = texture(k, u2).g, hs = smoothstep(.5, .18, lit) * K.a;
  float hatch = hs * smoothstep(.35, 0., b0.z) * .34 * (1. - fog) * grain * (1. - ph);
  vec3 paper = vec3(b0.w, b0.w - .004, b0.w - .019);
  vec3 col = mix(paper, mix(paper, C.rgb, mix(.94, 1., solid) * pencil), pa * (1. - fog * .55));
  col = mix(col, vec3(.085, .09, .115), clamp(max(inkv, hatch), 0., 1.) * .93);
  // الليل: طباشير فاتح على ورق أزرق، والضوء يلوّن ما يصله
  float nm = smoothstep(0., .3, night * 1.7 - b0.x);
  if (nm > 0.) {
    float lm = max(smoothstep(b0.x - .06, b0.x + .2, lit * 1.5) * step(.5, texture(k, u2).a), pa) * (1. - fog * .5);
    vec3 np = mix(vec3(.17, .2, .37), vec3(.09, .11, .25), smoothstep(.1, .95, v.y)) * (b0.w / .96);
    vec3 lp = paper * vec3(1., .88, .66);
    vec3 nc = mix(mix(np, lp, lm), mix(lp, C.rgb * mix(vec3(1.05, .96, .82), vec3(1.), solid), pencil), pa * (1. - fog * .4));
    vec2 q = P / 34., i = floor(q);
    float s1 = h(i + 3.), tw = .65 + .35 * sin(boil * 9. + s1 * 40.);
    float star = step(.7, s1) * smoothstep(1.9, .5, 34. * length(fract(q) - .2 - .6 * vec2(h(i), h(i + 9.)))) * tw;
    nc += vec3(.95, .9, .7) * star * (1. - step(.5, texture(k, v).a)) * (1. - e);
    nc = mix(nc, mix(vec3(.66, .73, .95), vec3(.085, .09, .115), lm), clamp(inkv, 0., 1.) * mix(.72, .93, lm));
    col = mix(col, nc, nm);
  }
  col *= 1. - .08 * smoothstep(.45, .85, length((v - .5) * vec2(1., .9)));
  frag = vec4(col, 1.);
}`;

export const shared = {
  focus: { value: new THREE.Vector3(0, -99, 0) },
  rad: { value: new THREE.Vector2(1, 3) },
  L: { value: new THREE.Vector3(0.45, 0.75, 0.5).normalize() },
  t: { value: 0 },
  night: { value: 0 },
  lamps: { value: 0 },
};

const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;
let nid = 0;

export const KIND = { print: 1, cloth: 2, skin: 3, hair: 4 };

export function mat(o = {}) {
  nid = (nid + 37) % 251;
  const u = (value) => ({ value });
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    uniforms: {
      ...shared,
      rep: u(new THREE.Vector2(...(o.rep || [1, 1]))),
      sway: u(o.sway || 0),
      ink: u(o.ink || white),
      map: u(o.map || white),
      col: u(new THREE.Color().setStyle(o.color || "#fff", THREE.LinearSRGBColorSpace)),
      useInk: u(o.ink ? 1 : 0),
      useMap: u(o.map ? 1 : 0),
      paint: u(o.paint || 0),
      id: u(o.id ?? (nid + 1) / 255),
      kind: u(o.kind || 0),
      cut: u(o.cut || 0),
      flat_: u(o.flat ? 1 : 0),
      dark: u(o.dark || 0),
      glow: u(o.glow || 0),
    },
  });
}
export const sm = (s, o = {}) => mat({ ink: s.ink, map: s.paint, ...o });

const target = (count) =>
  new THREE.WebGLRenderTarget(4, 4, { count, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

export function pipeline(renderer, brush) {
  const g = target(3);
  for (const i of [0, 2]) g.textures[i].minFilter = g.textures[i].magFilter = THREE.LinearFilter;
  const bake = target(2);
  bake.depthBuffer = false;
  const res = { value: new THREE.Vector2() };
  const u = {
    c: { value: g.textures[0] },
    n: { value: g.textures[1] },
    k: { value: g.textures[2] },
    a: { value: bake.textures[0] },
    b: { value: bake.textures[1] },
    brush: { value: brush },
    px: { value: new THREE.Vector2() },
    far: { value: new THREE.Vector2(11, 42) },
    boil: { value: 0 },
    night: shared.night,
    res,
  };
  const pass = (fragmentShader, uniforms) =>
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: SCREEN, fragmentShader, uniforms, depthTest: false });
  const comp = pass(COMP, u);
  const baker = pass(BAKE, { res });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), comp);
  quad.frustumCulled = false;
  const scene = new THREE.Scene().add(quad);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    u,
    resize(w, h, ratio) {
      const W = Math.round(w * ratio);
      const H = Math.round(h * ratio);
      g.setSize(W, H);
      bake.setSize(W, H);
      u.px.value.set(1 / W, 1 / H);
      res.value.set(w, h);
      quad.material = baker;
      renderer.setRenderTarget(bake);
      renderer.render(scene, cam);
      quad.material = comp;
      renderer.setRenderTarget(null);
    },
    render(s, camera) {
      renderer.setRenderTarget(g);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(s, camera);
      renderer.setRenderTarget(null);
      renderer.render(scene, cam);
    },
    dispose() {
      g.dispose();
      bake.dispose();
      comp.dispose();
      baker.dispose();
    },
  };
}
