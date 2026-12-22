// أدوات رسم يدوي: كل لوح له طبقتان، حبر وتلوين
import * as THREE from "three";
import { rng } from "./rng";

let q = 1;
// جودة الرسومات: أصغر على الجوال حتى لا تمتلئ الذاكرة
export const setQuality = (v) => {
  q = v;
};
export function sheet(w, h, seed, fn, base = "#fff") {
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = Math.round(w * q);
    c.height = Math.round(h * q);
    return c;
  };
  const ci = mk(),
    cp = mk(),
    i = ci.getContext("2d"),
    p = cp.getContext("2d"),
    r = rng(seed);
  i.scale(q, q);
  p.scale(q, q);
  i.fillStyle = "#fff";
  i.fillRect(0, 0, w, h);
  if (base) {
    p.fillStyle = base;
    p.fillRect(0, 0, w, h);
  }
  i.lineCap = i.lineJoin = "round";
  const D = {
    i,
    p,
    r,
    w,
    h,
    path(pts, lw = 3, a = 0.95, j = 1.6) {
      for (let k = 0; k < 2; k++) {
        i.strokeStyle = `rgba(22,24,30,${k ? a * 0.45 : a})`;
        i.lineWidth = lw * (k ? 0.6 : 0.8 + r() * 0.35);
        i.beginPath();
        pts.forEach(([x, y], n) => {
          if (!n) return i.moveTo(x + (r() - 0.5) * j, y + (r() - 0.5) * j);
          const [a0, b0] = pts[n - 1],
            L = Math.hypot(x - a0, y - b0),
            s = Math.max(1, Math.round(L / 46));
          for (let q = 1; q <= s; q++) {
            const t = q / s;
            i.lineTo(a0 + (x - a0) * t + (r() - 0.5) * j * 1.5, b0 + (y - b0) * t + (r() - 0.5) * j * 1.5);
          }
        });
        i.stroke();
      }
    },
    line(a, b, c, d, lw, al, j) {
      D.path(
        [
          [a, b],
          [c, d],
        ],
        lw,
        al,
        j,
      );
    },
    rect(x, y, w, h, lw, al, j) {
      D.path(
        [
          [x - 2, y],
          [x + w + 2, y],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x + w, y - 2],
          [x + w, y + h + 2],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x + w + 2, y + h],
          [x - 2, y + h],
        ],
        lw,
        al,
        j,
      );
      D.path(
        [
          [x, y + h + 2],
          [x, y - 2],
        ],
        lw,
        al,
        j,
      );
    },
    archPts(x, y, w, h, pt = 0.62) {
      const o = [
        [x, y + h],
        [x, y + w * pt],
      ];
      for (let k = 1; k < 12; k++) {
        const t = Math.PI * (1 - k / 12);
        o.push([x + w / 2 + (Math.cos(t) * w) / 2, y + w * pt - Math.sin(t) * w * pt]);
      }
      o.push([x + w, y + w * pt], [x + w, y + h]);
      return o;
    },
    poly(pts, c) {
      p.fillStyle = c;
      p.beginPath();
      pts.forEach(([x, y], n) => (n ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.closePath();
      p.fill();
    },
    wipe(pts) {
      i.fillStyle = "#fff";
      i.beginPath();
      pts.forEach(([x, y], n) => (n ? i.lineTo(x, y) : i.moveTo(x, y)));
      i.closePath();
      i.fill();
    },
    fill(x, y, w, h, c) {
      p.fillStyle = c;
      p.fillRect(x, y, w, h);
    },
    hatch(x, y, w, h, gap = 9, a = 0.5, lw = 1.4) {
      i.save();
      i.beginPath();
      i.rect(x, y, w, h);
      i.clip();
      for (let k = -h; k < w; k += gap * (0.8 + r() * 0.4))
        D.path(
          [
            [x + k, y + h],
            [x + k + h * 0.8, y],
          ],
          lw,
          a,
          1,
        );
      i.restore();
    },
    black(x, y, w, h) {
      i.fillStyle = "rgba(24,26,32,.9)";
      i.fillRect(x, y, w, h);
    },
    text(t, x, y, size, o = {}) {
      const arabic = /[\u0600-\u06ff]/.test(t);
      const family = o.font === "Patrick Hand" ? '"Patrick Hand", "Playpen Sans Arabic"' : '"Londrina Solid", "Lalezar"';
      let dy = 0;
      for (const g of [i, p]) {
        g.direction = arabic ? "rtl" : "ltr";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `${arabic ? 400 : o.weight || 400} ${size}px ${family}`;
        // النص الأطول من مكانه يصغر حتى يدخل
        const wide = g.measureText(t).width;
        let k = Math.min(1, o.max / wide || 1);
        g.font = g.font.replace(/[\d.]+px/, `${size * k}px`);
        // لوحة الاسم الكبير: نقاط الياء تنزل تحت السطر، فنوسّط الحروف بحدودها الفعلية
        if (o.tall) {
          const m = g.measureText(t);
          k *= Math.min(1, o.tall / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
          g.font = g.font.replace(/[\d.]+px/, `${size * k}px`);
          const f = g.measureText(t);
          dy = (f.actualBoundingBoxAscent - f.actualBoundingBoxDescent) / 2;
        }
      }
      y += dy;
      p.fillStyle = o.color || "#16181e";
      p.fillText(t, x, y);
      if (!o.outline) {
        i.fillStyle = "#16181e";
        i.fillText(t, x, y);
        return;
      }
      // الحد يُرسم أولاً ثم يُفرّغ الداخل، فلا تظهر خطوط بين الحروف العربية المتصلة
      i.strokeStyle = "#16181e";
      i.lineWidth = o.outline * 0.35;
      i.strokeText(t, x + 3, y - 2);
      i.lineWidth = o.outline * 1.6;
      i.strokeText(t, x, y);
      i.fillStyle = "#fff";
      i.fillText(t, x, y);
    },
  };
  fn(D);
  const tx = (c) => {
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    t.colorSpace = THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  return { ink: tx(ci), paint: tx(cp), w, h };
}
