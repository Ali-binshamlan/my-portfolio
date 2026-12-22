// مقاسات المشهد عند z=0، مشتركة بين الـ 3D والنصوص حتى تبقى متوافقة على كل شاشة
export const CAM_Z = 8.6;
export const FOV = 35;
export const HH = Math.tan((FOV * Math.PI) / 360) * CAM_Z; // نصف ارتفاع المشهد

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// يضع علي داخل المساحة بين نهاية النص (بالبكسل) والتذييل
function seat(top, bottom, u, max, tall) {
  const room = (bottom - top) * u;
  const s = Math.min(max, room / (tall + 0.4));
  return { y: HH - bottom * u + 0.4 * s + (room - s * (tall + 0.4)) * 0.4, s };
}

export function layout(w, h) {
  const u = (2 * HH) / h; // وحدة المشهد لكل بكسل
  const hw = (HH * w) / h;
  if (w / h < 1.05) {
    const sw = Math.min(hw * 1.84, 4.2);
    const sh = sw / 1.6;
    const y = HH - 0.42 - sh / 2;
    const homeText = h * 0.07 + clamp(w * 0.165, 48, 112) * 1.8 + 185;
    const workText = (0.42 + sh) / u + clamp(w * 0.036, 31, 58) + 190;
    return {
      narrow: true,
      home: { x: 0, ry: -0.28, ...seat(homeText, h - 56, u, Math.min(1.15, hw * 0.62), 3.2) },
      work: { x: 0, ry: -0.2, ...seat(workText, h - 56, u, Math.min(0.95, hw * 0.55), 2.6) },
      screen: { x: 0, y, w: sw, h: sh, ry: 0 },
    };
  }
  const k = Math.min(1, hw / 4.33);
  const text = clamp(w * 0.036, 31, 58) + 225;
  const room = 2 * HH - 0.35 - text * u;
  const sw = Math.min(4.75 * k, room * 1.6);
  const sh = sw / 1.6;
  return {
    narrow: false,
    home: { x: 0, y: -1.95, s: 1.16 * k, ry: -0.22 },
    work: { x: -2.85 * k, y: -1.75, s: 0.88 * k, ry: 0.55 },
    screen: { x: 1.45 * k, y: HH - 0.35 - (room - sh) * 0.35 - sh / 2, w: sw, h: sh, ry: -0.1 },
  };
}
