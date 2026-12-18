import { motion } from "framer-motion";

// ===== حركات خفيفة: ظهور بالشفافية فقط (بدون انزلاق) =====
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.55 } },
};
export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};
// تستخدمها صفحة المشروع
export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// ===== أزرار حادة الزوايا بأسلوب الرسم الهندسي =====
const base = "group inline-flex items-center gap-3 px-5 py-3 text-base md:text-lg font-semibold border-2 transition-colors select-none";
const looks = {
  white: "bg-white text-ink border-white hover:bg-signal hover:border-signal hover:text-white",
  signal: "bg-signal text-white border-signal hover:bg-ink hover:border-ink",
  ink: "bg-ink text-white border-ink hover:bg-signal hover:border-signal",
  outline: "bg-transparent border-current hover:bg-current/10",
};
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden className="transition-transform group-hover:translate-x-1">
      <path d="M3 12h17M14 6l6 6-6 6" />
    </svg>
  );
}
export function Btn({ look = "ink", children, className = "", ...rest }) {
  return (
    <button className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <Arrow />
    </button>
  );
}
export function LinkBtn({ look = "ink", children, className = "", ...rest }) {
  return (
    <a className={`${base} ${looks[look]} ${className}`} {...rest}>
      {children}
      <Arrow />
    </a>
  );
}

// تستخدمها صفحة المشروع
export function Chip({ children, className = "" }) {
  return <span className={`inline-flex items-center border border-ink/30 px-2.5 py-0.5 text-sm font-medium text-ink ${className}`}>{children}</span>;
}

// ===== علامات القص في زوايا إطار الصورة =====
export function Crop({ className = "" }) {
  const c = "absolute w-4 h-4 border-current";
  return (
    <span aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      <span className={`${c} -top-1 -left-1 border-t-2 border-l-2`} />
      <span className={`${c} -top-1 -right-1 border-t-2 border-r-2`} />
      <span className={`${c} -bottom-1 -left-1 border-b-2 border-l-2`} />
      <span className={`${c} -bottom-1 -right-1 border-b-2 border-r-2`} />
    </span>
  );
}

// ===== هيكل مشترك لكل لوحة =====
export function Sheet({ children, className = "" }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className={`relative h-full w-full pt-[88px] pb-[92px] md:pb-[104px] px-6 md:px-16 lg:px-24 flex flex-col justify-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function SheetTitle({ children, className = "", sub, small = false }) {
  return (
    <div className={`mb-4 md:mb-7 ${className}`}>
      <motion.h2 variants={fade} className={`font-display leading-[0.88] ${small ? "text-[clamp(2.6rem,5.4vw,4.8rem)]" : "text-[clamp(3rem,8.4vw,7.4rem)]"}`}>
        {children}
      </motion.h2>
      {sub && (
        <motion.p variants={fade} className="mt-2 max-w-xl text-base md:text-lg leading-relaxed opacity-80">
          {sub}
        </motion.p>
      )}
    </div>
  );
}

// صف في جدول المواصفات
export function SpecRow({ label, children }) {
  return (
    <motion.div variants={fade} className="grid grid-cols-[8.5rem_1fr] md:grid-cols-[11rem_1fr] gap-3 py-2.5 md:py-3.5 border-t border-current/30 last:border-b">
      <dt className="font-mono text-sm md:text-[15px] opacity-70">{label}</dt>
      <dd className="text-lg md:text-2xl leading-snug font-medium">{children}</dd>
    </motion.div>
  );
}
