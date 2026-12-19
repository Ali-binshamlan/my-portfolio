import { motion } from "framer-motion";

// ظهور هادئ بالشفافية فقط
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.45 } } };
export const fade = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6, ease: "easeOut" } } };
// تستخدمها صفحة المشروع
export const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };

const base = "group relative overflow-hidden isolate inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-base md:text-lg font-medium transition-colors duration-300 select-none before:absolute before:inset-0 before:-z-10 before:translate-y-full before:rounded-[inherit] before:transition-transform before:duration-300 hover:before:translate-y-0";
const looks = {
  primary: "bg-accent text-white before:bg-ink",
  ghost: "bg-white text-ink ring-1 ring-line hover:text-white before:bg-ink",
};
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="transition-transform group-hover:translate-x-0.5">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function Btn({ look = "primary", children, className = "", ...rest }) {
  return (
    <button className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <Arrow />
    </button>
  );
}
export function LinkBtn({ look = "primary", children, className = "", ...rest }) {
  return (
    <a className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <Arrow />
    </a>
  );
}

// تستخدمها صفحة المشروع
export function Chip({ children, className = "" }) {
  return <span className={`inline-flex items-center rounded-full bg-soft px-3 py-1 text-sm text-ink ${className}`}>{children}</span>;
}

export function Sheet({ children, className = "" }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className={`relative h-full w-full pt-[40px] md:pt-[56px] pb-[88px] md:pb-[88px] px-6 md:px-16 lg:px-28 flex flex-col justify-center ${className}`}>
      {children}
    </motion.div>
  );
}

export function SheetTitle({ children, className = "" }) {
  return (
    <h2 className={`font-display leading-[1.08] text-[clamp(2.4rem,5.6vw,4.6rem)] mb-6 md:mb-10 ${className}`}>
      <SplitText text={String(children)} delay={0.5} />
    </h2>
  );
}


// ===== حروف تصعد من قناع (مثل موقع anas) =====
export function SplitText({ text, className = "", delay = 0.5, stagger = 0.035, as: Tag = "span" }) {
  let n = 0;
  return (
    <Tag className={className} aria-label={text}>
      {text.split(" ").map((w, wi) => (
        <span key={wi} aria-hidden className="inline-block whitespace-nowrap overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] mr-[0.26em]">
          {[...w].map((c, ci) => (
            <motion.span
              key={ci}
              className="inline-block"
              initial={{ y: "115%", rotate: 6 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1], delay: delay + stagger * n++ }}
            >
              {c}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

// ===== نص يُكشف كلمة كلمة =====
export function WordReveal({ text, className = "", delay = 0.6, stagger = 0.045, as: Tag = "p" }) {
  return (
    <Tag className={className}>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={i}
          className="inline-block mr-[0.28em]"
          initial={{ opacity: 0.12, filter: "blur(4px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.5, delay: delay + i * stagger }}
        >
          {w}
        </motion.span>
      ))}
    </Tag>
  );
}

// ===== ختم دائري يدور =====
export function Stamp({ text, size = 150, className = "", children }) {
  const id = "stamp-" + text.length + size;
  const t = (text + " • ").repeat(2);
  return (
    <div className={`relative grid place-items-center rounded-full bg-white ring-1 ring-line shadow-[0_10px_30px_-12px_rgba(27,36,51,.3)] ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 spin-slow" aria-hidden>
        <defs>
          <path id={id} d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" />
        </defs>
        <text fontSize="19" fontWeight="500" letterSpacing="3" fill="#1b2433">
          <textPath href={`#${id}`}>{t}</textPath>
        </text>
      </svg>
      <div className="relative text-accent">{children}</div>
    </div>
  );
}

// ===== شريط متحرك =====
export function Marquee({ items, itemClass = "", reverse = false, dur = 36 }) {
  const list = [...items, ...items];
  return (
    <div className="overflow-hidden" aria-hidden>
      <div className={reverse ? "marquee-rev" : "marquee"} style={{ "--dur": `${dur}s` }}>
        {list.map((t, i) => (
          <span key={i} className={`shrink-0 whitespace-nowrap ${itemClass}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

// ===== كلمة ضخمة في الخلفية تنزلق ببطء =====
export function GiantWord({ children, color = "rgba(255,255,255,.7)", className = "" }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${className}`}>
      <motion.div
        initial={{ x: "0%" }}
        animate={{ x: ["0%", "-28%", "0%"] }}
        transition={{ duration: 40, repeat: Infinity, ease: "easeInOut" }}
        className="font-display whitespace-nowrap leading-none text-[clamp(9rem,28vw,26rem)] -ml-[3%]"
        style={{ color }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ===== شارة مسنّنة =====
export function Burst({ children, color = "#ffd25a", text = "#1b2433", size = 100, className = "" }) {
  return (
    <span
      className={`inline-grid place-items-center text-center font-display ${className}`}
      style={{
        width: size, height: size, background: color, color: text,
        clipPath: "polygon(50% 0%, 59% 9%, 71% 4%, 76% 15%, 88% 15%, 89% 27%, 100% 32%, 95% 43%, 100% 54%, 92% 62%, 94% 74%, 83% 78%, 80% 90%, 68% 89%, 59% 99%, 50% 92%, 41% 99%, 32% 89%, 20% 90%, 17% 78%, 6% 74%, 8% 62%, 0% 54%, 5% 43%, 0% 32%, 11% 27%, 12% 15%, 24% 15%, 29% 4%, 41% 9%)",
      }}
    >
      {children}
    </span>
  );
}
