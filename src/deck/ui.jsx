import { motion } from "framer-motion";

// ===== متحركات الظهور المتسلسل داخل كل شريحة =====
export const stagger = {
  hidden: {},
  show: { transition: { delayChildren: 0.25, staggerChildren: 0.09 } },
};
export const rise = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 16 } },
};
export const pop = {
  hidden: { opacity: 0, scale: 0.6, rotate: -8 },
  show: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 190, damping: 13 } },
};

// ===== بطاقة بأسلوب الملصقات: حدود سميكة وظل صلب =====
export function Sticker({ children, className = "", color = "#fff8e6", shadow = 8, as: Tag = "div", ...props }) {
  return (
    <Tag
      className={`border-[3px] border-ink rounded-3xl ${className}`}
      style={{ background: color, boxShadow: `0 ${shadow}px 0 #1f3a5f` }}
      {...props}
    >
      {children}
    </Tag>
  );
}

// ===== زر بارز ينضغط عند الضغط =====
export function Btn({ children, color = "#ff7a2f", edge = "#a8420a", text = "#fff", className = "", border = false, ...props }) {
  return (
    <motion.button
      whileHover={{ y: -3 }}
      whileTap={{ y: 5, boxShadow: `0 1px 0 ${edge}` }}
      style={{ background: color, color: text, boxShadow: `0 6px 0 ${edge}` }}
      className={`inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full font-display font-semibold text-base md:text-lg ${border ? "border-[3px] border-ink" : ""} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function LinkBtn({ children, color = "#ff7a2f", edge = "#a8420a", text = "#fff", className = "", border = false, ...props }) {
  return (
    <motion.a
      whileHover={{ y: -3 }}
      whileTap={{ y: 5, boxShadow: `0 1px 0 ${edge}` }}
      style={{ background: color, color: text, boxShadow: `0 6px 0 ${edge}` }}
      className={`inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full font-display font-semibold text-base md:text-lg ${border ? "border-[3px] border-ink" : ""} ${className}`}
      {...props}
    >
      {children}
    </motion.a>
  );
}

export function Chip({ children, color = "#fff", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border-2 border-ink text-xs md:text-sm font-bold ${className}`}
      style={{ background: color }}
    >
      {children}
    </span>
  );
}

// ===== شريط يتحرك باستمرار =====
export function Marquee({ items, reverse = false, className = "", itemClass = "" }) {
  const list = [...items, ...items];
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className={reverse ? "marquee-rev" : "marquee"}>
        {list.map((it, i) => (
          <span key={i} className={`shrink-0 ${itemClass}`}>
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

// ===== أشكال زخرفية عائمة =====
const shapeSet = [
  { t: "circle", c: "#ffd23f", s: 36, x: "97.2%", y: "22%", d: 6 },
  { t: "plus", c: "#ff7a2f", s: 30, x: "1%", y: "45%", d: 7 },
  { t: "ring", c: "#3d9bff", s: 38, x: "97%", y: "62%", d: 8 },
  { t: "square", c: "#5cc24a", s: 28, x: "1.2%", y: "70%", d: 5 },
  { t: "plus", c: "#3d9bff", s: 28, x: "97.2%", y: "40%", d: 9 },
];
export function Shapes({ colors, set = shapeSet }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {set.map((sh, i) => {
        const c = colors?.[i % colors.length] ?? sh.c;
        return (
          <motion.span
            key={i}
            className="absolute hidden sm:block"
            style={{ left: sh.x, top: sh.y, width: sh.s, height: sh.s }}
            animate={{ y: [0, -16, 0], rotate: [0, sh.t === "square" ? 45 : 90, 0] }}
            transition={{ duration: sh.d, repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
          >
            {sh.t === "circle" && <span className="block w-full h-full rounded-full" style={{ background: c }} />}
            {sh.t === "ring" && <span className="block w-full h-full rounded-full border-[7px]" style={{ borderColor: c }} />}
            {sh.t === "square" && <span className="block w-full h-full rounded-lg" style={{ background: c }} />}
            {sh.t === "plus" && (
              <svg viewBox="0 0 40 40" className="w-full h-full">
                <path d="M16 3h8v13h13v8H24v13h-8V24H3v-8h13z" fill={c} />
              </svg>
            )}
          </motion.span>
        );
      })}
    </div>
  );
}

// نجمة مسنّنة (شارة)
export function Burst({ children, color = "#ff7a2f", text = "#fff", size = 100, className = "", style }) {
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

// ===== هيكل مشترك لكل شريحة (يترك مساحة للشريط العلوي والسفلي) =====
export function SlideShell({ children, className = "" }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className={`relative h-full w-full pt-[78px] pb-[92px] md:pb-[88px] px-5 md:px-14 lg:px-20 flex flex-col justify-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function SlideTitle({ no, label, title, light = false, className = "" }) {
  return (
    <motion.div variants={rise} className={`mb-4 md:mb-6 ${className}`}>
      <p className="font-display font-semibold text-sm md:text-base tracking-widest uppercase opacity-80">
        {no} — {label}
      </p>
      <h2 className={`font-display font-bold leading-none text-4xl md:text-6xl lg:text-7xl ${light ? "text-white" : "text-ink"}`}>
        {title}
        <span className="inline-block w-3 h-3 md:w-4 md:h-4 rounded-full bg-sun border-[3px] border-ink ml-2" />
      </h2>
    </motion.div>
  );
}
