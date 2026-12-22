import { T } from "./content";
import { rng } from "./rng";

// إطار مرسوم باليد حول أي مربع: خطوطه تمتد مع المقاس وسماكتها ثابتة
function wobble(seed, j) {
  const r = rng(seed);
  const p = (x, y) => `${(x + (r() - 0.5) * j).toFixed(2)} ${(y + (r() - 0.5) * j).toFixed(2)}`;
  const side = (a, b) => [0.25, 0.5, 0.75, 1].map((t) => p(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t));
  const c = [
    [1, 1],
    [99, 1],
    [99, 99],
    [1, 99],
  ];
  return `M${p(1, 1)}L${c.flatMap((a, i) => side(a, c[(i + 1) % 4])).join("L")}Z`;
}

export function Outline({ seed = 1, fill = "var(--color-paper)", wide = 3, className = "", loose = 1.3 }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}
    >
      <path d={wobble(seed, loose)} style={{ fill }} stroke="var(--color-ink)" strokeWidth={wide} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={wobble(seed + 9, loose)} fill="none" stroke="var(--color-ink)" strokeOpacity=".45" strokeWidth={wide * 0.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const look = {
  main: "text-white [&_path:first-of-type]:hover:[fill:#1f4cb4]",
  plain: "text-ink [&_path:first-of-type]:hover:[fill:var(--color-sun)]",
};
export function Button({ href, main, seed = 3, className = "", children, ...rest }) {
  const Tag = href ? "a" : "button";
  const link = href?.startsWith("http") || href?.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Tag
      href={href}
      {...link}
      {...rest}
      className={`relative inline-flex min-h-11 items-center justify-center gap-2 px-4 py-1.5 text-xl leading-tight tiny:px-3 tiny:text-lg transition-transform active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-30 ${look[main ? "main" : "plain"]} ${className}`}
    >
      <Outline seed={seed} fill={main ? "var(--color-pen)" : "var(--color-paper)"} wide={2.5} loose={3} />
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Tag>
  );
}

export const Play = ({ on }) => (
  <svg aria-hidden viewBox="0 0 24 24" width="24" height="24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d={on ? "M6.200 5.100L9.800 4.900L9.900 19L6 19.200ZM14.100 4.900L17.900 5.100L17.800 19.100L14.200 19Z" : "M7 4.600L19 12.100L6.800 19.500Z"} />
  </svg>
);
export const Arrow = ({ turn = 0 }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ rotate: `${turn}deg` }}
  >
    <path d="M12.3 20.5C11.6 15 12.4 9.500 12 4.200M5.300 11.200C7.800 9 10 6.800 12 4C13.800 6.500 16.200 8.800 18.900 10.700" />
  </svg>
);

export const Sky = ({ night }) => (
  <svg aria-hidden viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path
      d={
        night
          ? "M16.8 12C16.700 14.800 14.700 16.800 12 16.700C9.200 16.800 7.200 14.700 7.300 12C7.200 9.200 9.300 7.200 12 7.300C14.800 7.200 16.900 9.300 16.800 12ZM12 2V4M12 20V22M2 12H4M20 12H22M5 5L6.300 6.400M17.700 17.600L19 19M19 5L17.600 6.400M6.300 17.700L5 19"
          : "M19.800 14.600C18.500 18.300 15 20.700 11.200 20.300C6.800 19.900 3.600 16.200 3.800 11.800C4 8 6.600 4.800 10.200 3.900C8.600 8.900 12.600 15.300 19.800 14.600Z"
      }
    />
  </svg>
);
export const Dials = ({ open }) => (
  <svg aria-hidden viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    {open ? (
      <path d="M6 6.200C10 10 14 14.200 18.200 18M18 6C14.200 10.200 10 14 6 18.200" />
    ) : (
      <path d="M4 7H12M18 7.100H20.200M4 16.800H6.200M12 17H20M15 4.400C16.600 4.300 17.700 5.500 17.600 7C17.700 8.600 16.500 9.700 15 9.600C13.400 9.700 12.300 8.500 12.400 7C12.300 5.500 13.500 4.300 15 4.400ZM9 14.400C10.600 14.300 11.700 15.500 11.600 17C11.700 18.600 10.500 19.700 9 19.600C7.400 19.700 6.300 18.500 6.400 17C6.300 15.500 7.500 14.300 9 14.400Z" />
    )}
  </svg>
);
export const Chevron = ({ up }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={up ? "rotate-180" : ""}
  >
    <path d="M5 9C7.500 11 9.800 13.200 12.100 15.800C14 13.300 16.300 11.100 19 9.200" />
  </svg>
);

export const Speaker = ({ on }) => (
  <svg aria-hidden viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.4 9.300L7.300 9.100L12.200 4.700L12 19.400L7.100 15.100L3.200 14.800Z" />
    <path
      d={
        on
          ? "M15.300 9C16.700 10.800 16.800 13.200 15.200 15.100M18 6.300C21.200 9.700 21 14.400 18.100 17.800"
          : "M16 9.300L21 14.800M20.900 9.200L15.900 14.900"
      }
    />
  </svg>
);

const zr = rng(8);
const TEAR = Array.from({ length: 23 }, (_, k) => [50 + (zr() - 0.5) * 8, (100 * k) / 22]);
const edge = TEAR.map(([x, y]) => `${x}% ${y}%`).join(",");

// ورقة تنشق من النص: للتحميل، وللانتقال إلى مكان بعيد
export function Rip({ open, progress }) {
  const loading = progress < 101;
  const n = Math.round(progress);
  return (
    <div className={`pointer-events-none fixed inset-0 z-20 overflow-hidden ${open ? "open" : "shut"}`}>
      <div className="half absolute inset-0 bg-paper" style={{ clipPath: `polygon(0 0,${edge},0 100%)` }} />
      <div className="half absolute inset-0 bg-paper" style={{ clipPath: `polygon(100% 0,${edge},100% 100%)` }} />
      <div className={`transition-opacity ${open ? "opacity-0 duration-100" : "opacity-100 delay-300"}`}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <polyline
            points={TEAR.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth="3"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ clipPath: loading ? `inset(0 0 ${100 - n}% 0)` : undefined, transition: "clip-path .3s" }}
          />
        </svg>
        {loading && (
          <p role="status" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-7 py-1 font-sign text-7xl font-black tabular-nums">
            <Outline seed={5} loose={4} wide={4} />
            <span className="relative">
              {n}%<span className="sr-only"> {T.loaded}</span>
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
