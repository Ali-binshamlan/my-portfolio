import { memo } from "react";

// خلفية سطح المكتب: أبراج شبام الطينية (حضرموت) برؤوسها المطلية بالجير، وقت الصباح
const FAR = [[0, 150], [70, 190], [150, 165], [215, 215], [300, 180], [380, 225], [455, 190], [540, 235], [620, 200], [700, 240], [785, 195], [860, 228], [940, 185], [1020, 220], [1105, 178], [1180, 206], [1262, 170], [1340, 198], [1420, 160], [1500, 188]];
const NEAR = [[-20, 120, 95], [90, 168, 80], [184, 140, 92], [292, 196, 78], [384, 150, 88], [488, 120, 96], [1010, 132, 90], [1114, 182, 82], [1212, 150, 94], [1320, 206, 80], [1414, 160, 90], [1518, 128, 96]];

export default memo(function Wallpaper() {
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9d0de" />
          <stop offset="0.6" stopColor="#d9eaec" />
          <stop offset="1" stopColor="#fbe9d2" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky)" />
      <circle cx="1180" cy="620" r="74" fill="#fff6e4" />
      <path d="M0 800 C220 690 420 740 640 700 S1100 640 1600 740 V1000 H0Z" fill="#edd2b3" />
      {FAR.map(([x, h]) => (
        <g key={x}>
          <rect x={x} y={905 - h} width="66" height={h + 100} fill="#dcae82" />
          <rect x={x} y={905 - h} width="66" height="20" fill="#fff8ec" />
        </g>
      ))}
      {NEAR.map(([x, h, w]) => (
        <g key={x}>
          <path d={`M${x + 5} ${960 - h} H${x + w - 5} L${x + w} 1000 H${x}Z`} fill="#c0835320" />
          <path d={`M${x + 5} ${960 - h} H${x + w - 5} L${x + w} 1000 H${x}Z`} fill="#c58a5c" />
          <rect x={x + 5} y={960 - h} width={w - 10} height="24" fill="#fff8ec" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x + 16 + c * ((w - 38) / 2)} y={960 - h + 42 + r * 34} width="7" height="15" rx="3" fill="#7d4b2c" />)
          )}
        </g>
      ))}
      <path d="M0 972 C300 940 520 962 800 950 S1300 938 1600 966 V1000 H0Z" fill="#2c7a5e" />
    </svg>
  );
});
