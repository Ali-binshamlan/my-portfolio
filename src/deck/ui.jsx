import { motion } from "framer-motion";

// ظهور هادئ بالشفافية فقط
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
export const fade = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6, ease: "easeOut" } } };
// تستخدمها صفحة المشروع
export const rise = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };

const base = "group inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-base md:text-lg font-medium transition-colors select-none";
const looks = {
  primary: "bg-accent text-white hover:bg-ink",
  ghost: "bg-white text-ink ring-1 ring-line hover:ring-ink",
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
    <motion.div variants={stagger} initial="hidden" animate="show" className={`relative h-full w-full pt-[96px] pb-[96px] md:pb-[84px] px-6 md:px-16 lg:px-28 flex flex-col justify-center ${className}`}>
      {children}
    </motion.div>
  );
}

export function SheetTitle({ children, className = "" }) {
  return (
    <motion.h2 variants={fade} className={`font-display leading-[1.02] text-[clamp(2.4rem,5.6vw,4.6rem)] mb-6 md:mb-10 ${className}`}>
      {children}
    </motion.h2>
  );
}
