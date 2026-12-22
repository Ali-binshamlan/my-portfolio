// كل الرسومات تُرسم هنا على لوحات canvas بخط يدوي، بدون صور جاهزة
import { sheet } from "./draw";

export const MUD = "#d8a86c",
  LIME = "#fbf6ea",
  WOOD = "#8a5530",
  TEAL = "#2f9aa0";
export const FLAGS = ["#e4572e", "#2f62d8", "#f3b61f", "#2f9aa0"];

// نافذة شبامية

function windowA(D, x, y, w, h, col = WOOD) {
  const a = D.archPts(x, y, w, h, 0.5),
    o = D.archPts(x - w * 0.16, y - w * 0.2, w * 1.32, h + w * 0.3, 0.5);
  D.wipe(o);
  D.poly(o, LIME);
  D.path(o, 3);
  D.line(x - w * 0.16, y + h + w * 0.1, x + w * 1.16, y + h + w * 0.1, 3);
  D.poly(a, col);
  D.path(a, 4);
  D.line(x, y + h, x + w, y + h, 4);
  const m = y + h * 0.42;
  D.line(x, m, x + w, m, 3);
  D.line(x + w / 2, y + 4, x + w / 2, y + h, 3);
  for (let k = 1; k < 5; k++) D.line(x + (w * k) / 5, m, x + (w * k) / 5, y + h, 1.4, 0.7);
  for (let k = 1; k < 5; k++) D.line(x, m + (h * 0.58 * k) / 5, x + w, m + (h * 0.58 * k) / 5, 1.4, 0.7);
  D.i.save();
  D.i.beginPath();
  a.forEach(([X, Y], n) => (n ? D.i.lineTo(X, Y) : D.i.moveTo(X, Y)));
  D.i.clip();
  D.hatch(x, y, w, h * 0.42, 7, 0.55, 1.5);
  D.i.restore();
}

// واجهة بيت طيني
export function facade(seed, o = {}) {
  return sheet(
    1024,
    2048,
    seed,
    (D) => {
      const r = D.r;
      for (let k = 0; k < 70; k++) {
        D.p.fillStyle = k % 2 ? "rgba(180,120,64,.10)" : "rgba(255,228,180,.13)";
        D.p.fillRect(r() * 1024 - 80, r() * 2048, 120 + r() * 300, 30 + r() * 120);
      }
      // حزمة الجير أعلى البيت
      const top = 300;
      D.p.fillStyle = LIME;
      D.p.fillRect(0, 0, 1024, top);
      for (let x = 0; x < 1024; x += 64)
        D.poly(
          [
            [x, top - 2],
            [x + 64, top - 2],
            [x + 52, top + 30 + r() * 50],
            [x + 14, top + 20 + r() * 40],
          ],
          LIME,
        );
      D.line(0, 46, 1024, 46, 4);
      for (let x = 20; x < 1010; x += 74) {
        const a = [
          [x, 46],
          [x + 27, 8],
          [x + 54, 46],
        ];
        D.path(a, 3);
      }
      D.path(
        Array.from({ length: 17 }, (_, k) => [k * 64, top + (k % 2 ? 26 : -4) + r() * 12]),
        3,
        0.8,
      );
      // مداميك لبن متفرقة
      for (let k = 0; k < 74; k++) {
        const x = r() * 960,
          y = 350 + r() * 1650,
          n = 1 + ((r() * 3) | 0);
        for (let q = 0; q < n; q++) {
          D.rect(x + q * 52 + (q % 2) * 4, y, 50, 22, 1.5, 0.55, 1.2);
        }
      }
      for (let k = 0; k < 18; k++) {
        const x = r() * 1024,
          y = 300 + r() * 1500;
        D.line(x, y, x + r() * 16 - 8, y + 60 + r() * 140, 1.5, 0.35);
      }
      const rows = o.rows || [
        [96, 4, 96, 150],
        [430, 3, 116, 190],
        [760, 3, 116, 190],
        [1090, 3, 96, 150],
      ];
      rows.forEach(([y, n, w, h], ri) => {
        const g = 1024 / n;
        for (let k = 0; k < n; k++) {
          const x = g * (k + 0.5) - w / 2 + (r() - 0.5) * 14;
          windowA(D, x, y, w, h, [WOOD, TEAL, WOOD, "#9c6236"][(ri + seed) % 4]);
          // بعض الشبابيك تضيء في الليل: نحفظها في شفافية الرسمة
          if (D.r() < 0.42) {
            D.p.globalCompositeOperation = "destination-out";
            D.p.fillStyle = "rgba(0,0,0,.5)";
            D.p.fillRect(x + 6, y + 6, w - 12, h - 12);
            D.p.globalCompositeOperation = "source-over";
          }
        }
        if (ri) {
          D.path(
            Array.from({ length: 20 }, (_, k) => [k * 56, y + h + 70 + (k % 2 ? 9 : -9)]),
            2.4,
            0.7,
          );
          D.fill(0, y + h + 60, 1024, 20, "rgba(251,246,234,.75)");
        }
      });
      const lo = [
        [90, 1500, 130, 170],
        [640, 1470, 150, 190],
      ];
      lo.forEach(([x, y, w, h], k) => {
        D.wipe([
          [x - 20, y - 20],
          [x + w + 20, y - 20],
          [x + w + 20, y + h + 20],
          [x - 20, y + h + 20],
        ]);
        D.fill(x - 18, y - 18, w + 36, h + 36, LIME);
        D.rect(x - 18, y - 18, w + 36, h + 36, 3);
        D.fill(x, y, w, h, [TEAL, "#d9622b", "#2f62d8"][(k + seed) % 3]);
        D.rect(x, y, w, h, 4);
        D.line(x + w / 2, y, x + w / 2, y + h, 3);
        for (let q = 1; q < 7; q++) {
          D.line(x + 6, y + (h * q) / 7, x + w / 2 - 6, y + (h * q) / 7, 2, 0.8);
          D.line(x + w / 2 + 6, y + (h * q) / 7, x + w - 6, y + (h * q) / 7, 2, 0.8);
        }
      });
      {
        const x = 360,
          y = 1700,
          w = 170,
          h = 348;
        const a = D.archPts(x, y, w, h, 0.5);
        D.wipe(a);
        D.poly(D.archPts(x - 26, y - 30, w + 52, h + 30, 0.5), LIME);
        D.path(D.archPts(x - 26, y - 30, w + 52, h + 30, 0.5), 3);
        D.poly(a, WOOD);
        D.path(a, 4);
        for (let q = 1; q < 5; q++) D.line(x + (w * q) / 5, y + 44, x + (w * q) / 5, y + h, 2, 0.8);
        D.line(x, y + 150, x + w, y + 150, 3);
        D.line(x, y + 260, x + w, y + 260, 3);
      }
      for (let k = 0; k < 3; k++) {
        const x = 300 + k * 250 + r() * 60,
          y = 1370 + r() * 50;
        D.black(x, y, 24, 50);
        D.fill(x, y, 24, 50, "#3b2a1f");
      }
      D.hatch(0, 1960, 1024, 88, 13, 0.4, 1.6);
    },
    MUD,
  );
}

// باب بنقش هندسي
export function doorTex(seed, col, icon) {
  return sheet(
    640,
    1024,
    seed,
    (D) => {
      D.rect(8, 8, 624, 1012, 6);
      D.fill(0, 0, 640, 1024, "#6e4122");
      D.fill(56, 56, 528, 968, col);
      D.rect(56, 56, 528, 962, 5);
      D.line(320, 56, 320, 1018, 5);
      D.line(56, 216, 584, 216, 4);
      for (let k = 0; k < 7; k++) {
        const x = 60 + k * 75;
        D.path(
          [
            [x, 212],
            [x + 36, 72],
            [x + 73, 212],
          ],
          2.4,
        );
        D.path(
          [
            [x + 14, 212],
            [x + 36, 124],
            [x + 58, 212],
          ],
          1.8,
          0.8,
        );
      }
      for (const x of [84, 348])
        for (let y = 250; y < 980; y += 182) {
          D.rect(x, y, 208, 160, 3);
          D.rect(x + 20, y + 20, 168, 120, 2.2, 0.85);
          D.path(
            [
              [x + 104, y + 34],
              [x + 170, y + 80],
              [x + 104, y + 126],
              [x + 38, y + 80],
              [x + 104, y + 34],
            ],
            2.4,
          );
          D.poly(
            [
              [x + 104, y + 34],
              [x + 170, y + 80],
              [x + 104, y + 126],
              [x + 38, y + 80],
            ],
            "rgba(255,226,160,.5)",
          );
        }
      for (let y = 236; y < 1010; y += 62)
        for (const x of [68, 304, 336, 572]) {
          D.i.beginPath();
          D.i.arc(x, y, 6, 0, 7);
          D.i.lineWidth = 3;
          D.i.stroke();
          D.p.fillStyle = "#e9c46a";
          D.p.beginPath();
          D.p.arc(x, y, 7, 0, 7);
          D.p.fill();
        }
      for (let k = 0; k < 26; k++) {
        const x = 70 + D.r() * 500,
          y = 230 + D.r() * 700;
        D.line(x, y, x + D.r() * 8 - 4, y + 40 + D.r() * 90, 1.3, 0.4);
      }
      for (const x of [288, 352]) {
        D.i.lineWidth = 5;
        D.i.beginPath();
        D.i.arc(x, 640, 21, 0, 7);
        D.i.stroke();
      }
      icon && icon(D);
    },
    col,
  );
}

export const signTex = (t, seed, c = "#e2b67c") =>
  sheet(
    768,
    240,
    seed,
    (D) => {
      D.fill(0, 0, 768, 240, c);
      D.rect(8, 8, 752, 224, 6);
      D.line(12, 84, 756, 80, 2, 0.5);
      D.line(12, 160, 756, 164, 2, 0.5);
      for (let k = 0; k < 12; k++) {
        const x = D.r() * 640,
          y = 20 + D.r() * 200;
        D.line(x, y, x + 60 + D.r() * 70, y + D.r() * 6, 1.4, 0.45);
      }
      D.i.fillStyle = "#fff";
      D.i.globalAlpha = 0.85;
      D.i.fillRect(60, 58, 648, 126);
      D.i.globalAlpha = 1;
      D.text(t, 384, 126, 116, { max: 620 });
      for (const [x, y] of [
        [32, 32],
        [736, 32],
        [32, 208],
        [736, 208],
      ]) {
        D.i.beginPath();
        D.i.arc(x, y, 7, 0, 7);
        D.i.stroke();
      }
    },
    c,
  );

export const groundTex = () =>
  sheet(
    1024,
    2048,
    77,
    (D) => {
      const r = D.r;
      D.fill(0, 0, 1024, 2048, "#e8cfa4");
      for (let k = 0; k < 26; k++) {
        let y = k * 80;
        let x = -40;
        while (x < 1040) {
          const w = 90 + r() * 110,
            p = [
              [x + 8, y + 8 + r() * 10],
              [x + w * 0.5, y + 2 + r() * 8],
              [x + w - 8, y + 8 + r() * 12],
              [x + w - 4, y + 66],
              [x + w * 0.5, y + 74],
              [x + 10, y + 68],
              [x + 8, y + 8],
            ];
          D.path(p, 2.4, 0.72);
          D.poly(p, ["#dcb67f", "#efd9b0", "#d5a972"][(r() * 3) | 0]);
          if (r() < 0.3) D.line(x + 20, y + 30, x + w * 0.5, y + 36 + r() * 20, 1.4, 0.4);
          x += w;
        }
      }
    },
    "#e8cfa4",
  );

export const gateTex = () =>
  sheet(
    2048,
    1024,
    91,
    (D) => {
      const r = D.r;
      for (let y = 10; y < 1024; y += 34) {
        let x = -(y % 68 ? 40 : 0);
        while (x < 2048) {
          if (r() < 0.36) D.rect(x, y, 76, 28, 1.6, 0.5, 1.2);
          x += 80;
        }
      }
      for (let k = 0; k < 60; k++) {
        D.p.fillStyle = k % 2 ? "rgba(180,120,64,.12)" : "rgba(255,228,180,.16)";
        D.p.fillRect(r() * 2048 - 80, r() * 1024, 120 + r() * 300, 30 + r() * 120);
      }
      windowA(D, 250, 250, 150, 250);
      windowA(D, 1650, 250, 150, 250);
      windowA(D, 70, 250, 110, 190, TEAL);
      windowA(D, 1868, 250, 110, 190, TEAL);
      D.line(0, 1000, 2048, 1002, 3);
      D.hatch(0, 940, 2048, 80, 15, 0.35, 1.5);
    },
    MUD,
  );

export const palmTex = () =>
  sheet(
    1024,
    1400,
    9,
    (D) => {
      const r = D.r,
        cx = 520,
        cy = 430;
      D.i.clearRect(0, 0, 1, 1);
      const tr = [
        [cx - 34, cy],
        [cx - 26, cy + 420],
        [cx - 52, 1396],
        [cx + 58, 1396],
        [cx + 30, cy + 420],
        [cx + 34, cy],
      ];
      D.poly(tr, "#a8763f");
      D.path([tr[0], tr[1], tr[2]], 5);
      D.path([tr[5], tr[4], tr[3]], 5);
      for (let y = cy + 40; y < 1390; y += 36)
        D.path(
          [
            [cx - 36, y],
            [cx - 12, y + 20],
            [cx + 8, y + 2],
            [cx + 34, y + 18],
          ],
          3,
          0.8,
        );
      const fr = [];
      for (let k = 0; k < 17; k++) fr.push(k);
      fr.sort((a, b) => Math.abs(b - 8) - Math.abs(a - 8));
      for (const k of fr) {
        const an = Math.PI * (1.12 - (k * 1.24) / 16),
          L = 350 + r() * 90,
          dr = 0.16 + Math.abs(Math.cos(an)) * 0.62;
        const P = (t) => [cx + Math.cos(an) * L * t, cy - Math.sin(an) * L * t * 0.95 + dr * L * 0.95 * t * t];
        const up = [],
          dn = [];
        for (let q = 0; q <= 13; q++) {
          const t = q / 13,
            [x, y] = P(t),
            [x2, y2] = P(t + 0.03),
            l = Math.hypot(x2 - x, y2 - y) || 1,
            nx = -(y2 - y) / l,
            ny = (x2 - x) / l,
            w = 54 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12));
          up.push([x + nx * w + ((x2 - x) / l) * 22, y + ny * w + ((y2 - y) / l) * 22], [x + nx * w * 0.4, y + ny * w * 0.4]);
          dn.unshift([x - nx * w * 0.4, y - ny * w * 0.4], [x - nx * w + ((x2 - x) / l) * 22, y - ny * w + ((y2 - y) / l) * 22]);
        }
        const o = [P(0), ...up, P(1.06), ...dn, P(0)];
        D.wipe(o);
        D.poly(o, ["#4f9a4a", "#3b7f45", "#69ad52"][k % 3]);
        D.path(o, 3, 0.95, 1);
        D.path([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), 3);
      }
      for (const [x, y] of [
        [-26, 26],
        [8, 40],
        [34, 20],
        [-4, 62],
      ]) {
        D.i.fillStyle = "#fff";
        for (const c of [D.i, D.p]) {
          c.beginPath();
          c.arc(cx + x, cy + y, 19, 0, 7);
          if (c === D.p) c.fillStyle = "#d9822b";
          c.fill();
        }
        D.i.lineWidth = 3;
        D.i.strokeStyle = "#16181e";
        D.i.stroke();
      }
    },
    null,
  );

export const potTex = () =>
  sheet(
    512,
    768,
    14,
    (D) => {
      const r = D.r;
      for (let k = 0; k < 11; k++) {
        const a = Math.PI * (0.12 + (0.76 * k) / 10),
          L = 230 + r() * 110,
          x = 256 + Math.cos(a) * L * 0.8,
          y = 430 - Math.sin(a) * L;
        const mx = 256 + Math.cos(a) * L * 0.42,
          my = 430 - Math.sin(a) * L * 0.62,
          nx = Math.sin(a) * 34,
          ny = Math.cos(a) * 34;
        const o = [
          [256, 440],
          [mx - nx, my - ny],
          [x, y],
          [mx + nx, my + ny],
          [256, 440],
        ];
        D.wipe(o);
        D.poly(o, ["#4f9a4a", "#3b7f45", "#69ad52"][k % 3]);
        D.path(o, 4);
        D.line(256, 440, x, y, 2, 0.7);
      }
      const b = [
        [140, 430],
        [372, 430],
        [352, 480],
        [330, 740],
        [182, 740],
        [160, 480],
        [140, 430],
      ];
      D.wipe(b);
      D.poly(b, "#d9622b");
      D.path(b, 5);
      D.line(160, 482, 352, 482, 4);
      D.path(
        [
          [168, 560],
          [205, 590],
          [256, 562],
          [306, 590],
          [344, 560],
        ],
        3,
      );
    },
    null,
  );

export const crateTex = () =>
  sheet(
    512,
    512,
    31,
    (D) => {
      D.fill(0, 0, 512, 512, "#c98f52");
      D.rect(8, 8, 496, 496, 8);
      for (let k = 1; k < 4; k++) D.line(8, k * 126, 504, k * 126, 5);
      D.line(20, 500, 492, 20, 6);
      D.line(56, 504, 504, 56, 6);
    },
    "#c98f52",
  );

// راية سنة من الخبرات
export const bannerTex = (i, [y, a, b, c]) =>
  sheet(
    640,
    1024,
    600 + i,
    (D) => {
      const o = [
        [10, 10],
        [630, 10],
        [630, 1010],
        [320, 880],
        [10, 1010],
        [10, 10],
      ];
      D.i.clearRect(0, 0, 1, 1);
      D.poly(o, c);
      D.path(o, 8);
      D.path(
        [
          [40, 44],
          [600, 44],
          [600, 948],
          [320, 830],
          [40, 948],
          [40, 44],
        ],
        3,
        0.8,
      );
      D.i.fillStyle = "#fff";
      D.i.fillRect(70, 250, 500, 370);
      D.poly(
        [
          [70, 250],
          [570, 250],
          [570, 620],
          [70, 620],
        ],
        "#fbf6ea",
      );
      D.rect(70, 250, 500, 370, 4);
      D.text(y, 320, 376, 220, { weight: 900 });
      D.text(a, 320, 508, 58, { max: 510, font: "Patrick Hand" });
      D.text(b, 320, 570, 50, { max: 510, font: "Patrick Hand" });
      for (let k = 0; k < 6; k++) {
        const x = 90 + k * 92;
        D.path(
          [
            [x - 26, 150],
            [x, 110],
            [x + 26, 150],
            [x, 190],
            [x - 26, 150],
          ],
          3,
        );
        D.poly(
          [
            [x - 26, 150],
            [x, 110],
            [x + 26, 150],
            [x, 190],
          ],
          "rgba(255,255,255,.35)",
        );
      }
    },
    null,
  );
// طائرة ورقية عليها اسم تقنية
export const kiteTex = (i, n, c) =>
  sheet(
    512,
    640,
    60 + i,
    (D) => {
      const p = [
        [256, 8],
        [500, 250],
        [256, 632],
        [12, 250],
        [256, 8],
      ];
      D.poly(p, c);
      D.poly(
        [
          [256, 8],
          [500, 250],
          [256, 250],
        ],
        "rgba(255,255,255,.28)",
      );
      D.poly(
        [
          [12, 250],
          [256, 250],
          [256, 632],
        ],
        "rgba(0,0,0,.10)",
      );
      D.path(p, 7);
      D.line(256, 8, 256, 632, 3);
      D.line(12, 250, 500, 250, 3);
      const s = n.length > 8 ? 74 : n.length > 6 ? 86 : 104;
      D.i.fillStyle = "#fff";
      D.i.fillRect(96, 206, 320, 96);
      D.poly(
        [
          [96, 206],
          [416, 206],
          [416, 302],
          [96, 302],
        ],
        "#fff",
      );
      D.rect(96, 206, 320, 96, 3);
      D.text(n, 256, 256, s);
    },
    c,
  );

export const nameTex = (t) =>
  sheet(
    1536,
    640,
    500,
    (D) => {
      D.text(t, 768, 304, 640, { weight: 900, max: 1440, tall: 560, outline: 16, color: "#2f62d8" });
    },
    "#fff",
  );
export const subTex = (t) =>
  sheet(
    760,
    150,
    501,
    (D) => {
      D.poly(
        [
          [8, 20],
          [752, 8],
          [752, 130],
          [8, 142],
        ],
        "#f3b61f",
      );
      D.wipe([
        [8, 20],
        [752, 8],
        [752, 130],
        [8, 142],
      ]);
      D.path(
        [
          [8, 20],
          [752, 8],
          [752, 130],
          [8, 142],
          [8, 20],
        ],
        6,
      );
      D.text(t, 380, 76, 86, { max: 690, font: "Patrick Hand" });
    },
    null,
  );
// قطعة ورق عليها رمز برمجي
export const pieceTex = (i, mark, c) =>
  sheet(
    256,
    256,
    820 + i,
    (D) => {
      const o = [
        [18, 26],
        [232, 14],
        [242, 230],
        [24, 240],
        [18, 26],
      ];
      D.poly(o, c);
      D.path(o, 12);
      D.i.fillStyle = "#16181e";
      D.p.fillStyle = "#16181e";
      for (const g of [D.i, D.p]) {
        g.font = `700 ${mark.length > 2 ? 104 : 124}px "Courier New", "DejaVu Sans Mono", monospace`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineWidth = 7;
        g.strokeStyle = "#16181e";
        const t = mark.replace(" ", "");
        g.strokeText(t, 129, 130, 180);
        g.fillText(t, 129, 130, 180);
      }
    },
    null,
  );
export const capTex = (i, t) =>
  sheet(
    640,
    96,
    40 + i,
    (D) => {
      D.text(t, 320, 50, 64, { max: 610, font: "Patrick Hand" });
    },
    "#fff",
  );
export const boardTex = (i, t, c) =>
  sheet(
    768,
    200,
    700 + i,
    (D) => {
      const o = [
        [12, 14],
        [650, 8],
        [756, 100],
        [652, 190],
        [14, 184],
        [12, 14],
      ];
      D.poly(o, c);
      D.path(o, 8);
      for (let k = 0; k < 9; k++) {
        const x = 30 + D.r() * 480,
          y = 24 + D.r() * 150;
        D.line(x, y, x + 60 + D.r() * 70, y + D.r() * 6, 1.4, 0.45);
      }
      D.wipe([
        [60, 46],
        [620, 46],
        [620, 154],
        [60, 154],
      ]);
      D.poly(
        [
          [60, 46],
          [620, 46],
          [620, 154],
          [60, 154],
        ],
        "#fbf6ea",
      );
      D.text(t, 340, 102, 100, { max: 520 });
    },
    null,
  );
// جيران الحارة: خمسة وجوه مختلفة
const NEIGHBOURS = [
  { skin: "#b77b52", coat: "#fbf6ea", hat: "turban", beard: "#f4f1ea" },
  { skin: "#c98f63", coat: "#e4572e", hat: "tails", hair: "#2b2222" },
  { skin: "#c08457", coat: "#2f9aa0", hat: "scarf", scarf: "#8c5bd6" },
  { skin: "#a96e47", coat: "#f3b61f", hat: "curls", hair: "#2b2222" },
  { skin: "#bb8054", coat: "#2f62d8", hat: "cap", beard: "#33282a" },
];
const oval = (x, y, a, b, from = 0, to = Math.PI * 2, n = 26) =>
  Array.from({ length: n + 1 }, (_, k) => {
    const t = from + ((to - from) * k) / n;
    return [x + Math.cos(t) * a, y + Math.sin(t) * b];
  });
const patch = (D, pts, c, lw = 7) => {
  D.wipe(pts);
  D.poly(pts, c);
  D.path([...pts, pts[0]], lw, 0.95, 2);
};
const dot = (D, x, y, a, b, c = "#16181e") => {
  for (const g of [D.i, D.p]) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, 7);
    g.fill();
  }
};
export const neighbourTex = (k) =>
  sheet(
    512,
    640,
    840 + k,
    (D) => {
      const { skin, coat, hat, beard, hair, scarf } = NEIGHBOURS[k];
      if (hat === "tails") for (const s of [-1, 1]) patch(D, oval(256 + s * 158, 262, 46, 78), hair);
      if (hat === "scarf") patch(D, oval(256, 250, 170, 208), scarf);
      patch(
        D,
        [
          [70, 636],
          [84, 520],
          [150, 458],
          [256, 440],
          [362, 458],
          [428, 520],
          [442, 636],
        ],
        coat,
      );
      if (hat !== "scarf")
        patch(
          D,
          [
            [212, 380],
            [300, 380],
            [306, 456],
            [256, 492],
            [206, 456],
          ],
          skin,
          5,
        );
      if (hat === "curls")
        for (let j = 0; j < 9; j++) patch(D, oval(256 + Math.cos(Math.PI * (1 + j / 8)) * 118, 196 + Math.sin(Math.PI * (1 + j / 8)) * 96, 50, 48), hair, 4);
      patch(D, oval(256, 268, hat === "scarf" ? 112 : 124, 142), skin);
      if (hat !== "scarf") for (const s of [-1, 1]) patch(D, oval(256 + s * 126, 278, 20, 30), skin, 5);
      if (beard && hat === "turban") {
        patch(D, [...oval(256, 300, 122, 150, 0.05, Math.PI - 0.05), [170, 330], [256, 352], [342, 330]], beard, 5);
        for (let j = 0; j < 6; j++) D.line(196 + j * 24, 372, 200 + j * 22, 420, 3, 0.6);
      }
      if (beard)
        patch(
          D,
          [
            [204, 330],
            [256, 308],
            [308, 330],
            [290, 342],
            [256, 332],
            [222, 342],
          ],
          beard,
          4,
        );
      for (const s of [-1, 1]) {
        dot(D, 256 + s * 48, 254, 12, 17);
        dot(D, 256 + s * 48 + 4, 247, 4, 5, "#fff");
        D.path(
          [
            [256 + s * 72, 218],
            [256 + s * 50, 206],
            [256 + s * 26, 214],
          ],
          6,
        );
        D.p.fillStyle = "rgba(228,87,46,.28)";
        D.p.beginPath();
        D.p.ellipse(256 + s * 78, 302, 24, 15, 0, 0, 7);
        D.p.fill();
      }
      D.path(
        [
          [256, 258],
          [270, 294],
          [250, 298],
        ],
        4,
      );
      const mouth = oval(256, beard ? 348 : 330, 42, 30, 0.1, Math.PI - 0.1, 12);
      patch(D, mouth, "#fff", 5);
      if (hat === "tails") patch(D, [...oval(256, 214, 128, 96, Math.PI, Math.PI * 2), [330, 176], [256, 196], [182, 176]], hair);
      if (hat === "turban") {
        patch(D, oval(256, 150, 146, 66), "#fbf6ea");
        D.path(oval(256, 190, 150, 78, Math.PI * 1.1, Math.PI * 1.75, 10), 4);
        D.path(oval(226, 170, 130, 60, Math.PI * 1.25, Math.PI * 1.95, 10), 4);
        D.path(
          Array.from({ length: 9 }, (_, j) => [124 + j * 33, 186 + (j % 2) * 12]),
          4,
          0.8,
        );
      }
      if (hat === "cap") {
        patch(D, [...oval(256, 188, 126, 92, Math.PI, Math.PI * 2), [382, 204], [130, 204]], "#fbf6ea");
        D.path(
          Array.from({ length: 13 }, (_, j) => [138 + j * 19.6, 190 - (j % 2) * 22]),
          4,
          0.8,
        );
      }
      if (hat === "scarf") {
        D.path(oval(256, 268, 132, 160, Math.PI * 1.1, Math.PI * 1.9, 12), 4, 0.7);
        patch(
          D,
          [
            [142, 400],
            [256, 420],
            [370, 400],
            [400, 470],
            [256, 540],
            [112, 470],
          ],
          scarf,
          6,
        );
      }
      if (hat === "turban" || hat === "cap") {
        D.line(256, 500, 256, 636, 4, 0.8);
        for (const y of [530, 580]) dot(D, 270, y, 6, 6);
      }
    },
    null,
  );
export const armTex = (k) =>
  sheet(
    200,
    400,
    860 + k,
    (D) => {
      const { skin, coat } = NEIGHBOURS[k];
      for (let j = 0; j < 4; j++) {
        const x = 62 + j * 25;
        patch(
          D,
          [
            [x - 11, 92],
            [x - 14 + j * 2, 26 + Math.abs(j - 1.5) * 9],
            [x + 8 + j * 2, 24 + Math.abs(j - 1.5) * 9],
            [x + 12, 92],
          ],
          skin,
          5,
        );
      }
      patch(D, oval(100, 118, 52, 48), skin, 6);
      patch(
        D,
        [
          [60, 168],
          [142, 168],
          [168, 396],
          [36, 396],
        ],
        coat,
        7,
      );
      D.line(56, 196, 146, 196, 4, 0.8);
    },
    null,
  );
// راية قماش للمناسبات الوطنية: مثلثات ومعينات بدون شعارات
export const clothTex = (kind) => {
  const [main, light, third] = kind === "founding" ? ["#8c2f2b", "#f6e7c8", "#1f6b45"] : ["#1f8a4c", "#ffffff", "#ffffff"];
  return sheet(
    400,
    976,
    880,
    (D) => {
      const o = [
        [8, 6],
        [392, 6],
        [392, 966],
        [200, 860],
        [8, 966],
      ];
      patch(D, o, main, 9);
      for (const y of [70, 640]) {
        D.fill(12, y, 376, 120, light);
        D.line(10, y, 390, y, 5);
        D.line(10, y + 120, 390, y + 120, 5);
        for (let j = 0; j < 5; j++) {
          const x = 14 + j * 75;
          const t = [
            [x, y + 114],
            [x + 37, y + 14],
            [x + 74, y + 114],
          ];
          D.poly(t, j % 2 ? main : kind === "founding" ? third : main);
          D.path([...t, t[0]], 4);
        }
      }
      for (const [y, s] of [
        [300, 74],
        [510, 74],
      ]) {
        for (const [m, c] of [
          [1, light],
          [0.5, kind === "founding" ? third : main],
        ]) {
          const d = [
            [200, y - s * m],
            [200 + s * 1.5 * m, y],
            [200, y + s * m],
            [200 - s * 1.5 * m, y],
          ];
          D.poly(d, c);
          D.path([...d, d[0]], 4);
        }
      }
    },
    null,
  );
};
