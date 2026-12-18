import { motion } from "framer-motion";

// ===== متحركات الظهور المتسلسل داخل كل شريحة =====
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.62 } },
};
export const rise = {
  hidden: { opacity: 0, y: 46 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 18 } },
};
export const pop = {
  hidden: { opacity: 0, scale: 0.86, y: 30 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 130, damping: 15 } },
};

// ===== أزرار على شكل كبسولة بأسلوب موقع anas =====
const base =
  "group inline-flex items-center gap-2.5 rounded-full pl-6 pr-2 py-2 text-base md:text-lg font-semibold transition-colors select-none";
const looks = {
  dark: "bg-ink text-white hover:bg-deep",
  light: "bg-white text-ink ring-1 ring-ink/15 hover:bg-mist",
  coral: "bg-coral text-white hover:bg-ink",
  lilac: "bg-lilac text-ink hover:bg-white",
};
const dot = {
  dark: "bg-lilac text-ink",
  light: "bg-ink text-white",
  coral: "bg-white text-coral",
  lilac: "bg-ink text-white",
};
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function Btn({ look = "dark", children, className = "", ...rest }) {
  return (
    <motion.button whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }} className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <span className={`grid place-items-center w-9 h-9 rounded-full transition-transform group-hover:translate-x-0.5 ${dot[look]}`}>
        <Arrow />
      </span>
    </motion.button>
  );
}
export function LinkBtn({ look = "dark", children, className = "", ...rest }) {
  return (
    <motion.a whileHover={{ y: -3 }} whileTap={{ scale: 0.96 }} className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <span className={`grid place-items-center w-9 h-9 rounded-full transition-transform group-hover:translate-x-0.5 ${dot[look]}`}>
        <Arrow />
      </span>
    </motion.a>
  );
}

export function Chip({ children, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/70 ring-1 ring-ink/15 px-3.5 py-1 text-sm md:text-base font-semibold text-ink ${className}`}>
      {children}
    </span>
  );
}

// ===== شريط نصوص متحرك =====
export function Marquee({ items, itemClass = "", reverse = false }) {
  const list = [...items, ...items];
  return (
    <div className="overflow-hidden" aria-hidden>
      <div className={reverse ? "marquee-rev" : "marquee"}>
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
export function GiantWord({ children, color = "rgba(255,255,255,.55)", className = "" }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 overflow-hidden select-none ${className}`}>
      <motion.div
        initial={{ x: "-8%" }}
        animate={{ x: ["-8%", "-30%", "-8%"] }}
        transition={{ duration: 36, repeat: Infinity, ease: "easeInOut" }}
        className="font-display whitespace-nowrap leading-none text-[clamp(8rem,26vw,24rem)]"
        style={{ color }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ===== نجمة مسنّنة (شارة) =====
export function Burst({ children, color = "#f46844", text = "#fff", size = 100, className = "", style }) {
  return (
    <span
      className={`inline-grid place-items-center text-center font-display ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        color: text,
        clipPath:
          "polygon(50% 0%, 59% 9%, 71% 4%, 76% 15%, 88% 15%, 89% 27%, 100% 32%, 95% 43%, 100% 54%, 92% 62%, 94% 74%, 83% 78%, 80% 90%, 68% 89%, 59% 99%, 50% 92%, 41% 99%, 32% 89%, 20% 90%, 17% 78%, 6% 74%, 8% 62%, 0% 54%, 5% 43%, 0% 32%, 11% 27%, 12% 15%, 24% 15%, 29% 4%, 41% 9%)",
        ...style,
      }}
    >
      {children}
    </span>
  );
}

// ===== هيكل مشترك لكل شريحة =====
export function SlideShell({ children, className = "" }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className={`relative h-full w-full pt-[84px] pb-[92px] md:pb-[88px] px-5 md:px-14 lg:px-20 flex flex-col justify-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

// عنوان القسم: رقم بين قوسين + عنوان ضخم بخط Gloock وكلمة مائلة ملوّنة
export function SlideTitle({ no, label, children, className = "" }) {
  return (
    <div className={`mb-4 md:mb-6 ${className}`}>
      <motion.p variants={rise} className="text-base md:text-xl italic font-semibold mb-1 opacity-80">
        ({no}) {label}
      </motion.p>
      <motion.h2 variants={rise} className="font-display leading-[0.98] text-[clamp(2.4rem,6.4vw,5.6rem)]">
        {children}
      </motion.h2>
    </div>
  );
}
