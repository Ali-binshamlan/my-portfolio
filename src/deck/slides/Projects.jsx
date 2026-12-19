import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { projects } from "../../components/MyProjectsData";
import { Sheet, fade, GiantWord } from "../ui";

const n = projects.length;
const AUTO_MS = 4800;
const name = (p) => p.title.split("(")[0].trim();
const tints = ["#f2f5fc", "#e8eeff", "#fff3d1", "#ffe6df", "#eee9ff"];
const host = (p) => {
  try {
    return new URL(p.demo).host;
  } catch {
    return "localhost";
  }
};
const arrow = (d) => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

export default function Projects() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);
  const w = useWidth(trackRef);

  const cardW = w < 640 ? Math.min(w * 0.72, 300) : Math.min(w * 0.36, 460);
  const gap = w < 640 ? 16 : 28;
  const x = w / 2 - cardW / 2 - active * (cardW + gap);

  // تشغيل تلقائي يتوقف عند تفاعل الزائر
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % n), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, paused]);

  const move = (d) => {
    setPaused(true);
    setActive((a) => (a + d + n) % n);
  };

  // الأسهم يسار/يمين تتنقل بين المشاريع بدل الأقسام
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.stopPropagation();
      move(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const p = projects[active];
  const short = p.description.length > 150 ? p.description.slice(0, 150).trim() + "…" : p.description;

  return (
    <Sheet className="!px-0">
      <GiantWord color="rgba(47,91,232,.10)" className="top-[28px] md:top-[24px]">
        Projects • Projects
      </GiantWord>
      <h2 className="sr-only">Projects</h2>

      <div className="relative w-full" data-no-swipe onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {/* مسار البطاقات: ينزلق أفقياً ويُبقي المشروع النشط في الوسط */}
        <motion.div variants={fade} ref={trackRef} className="relative overflow-hidden py-4">
          <motion.div className="flex items-stretch" style={{ gap }} initial={false} animate={{ x }} transition={{ type: "spring", stiffness: 90, damping: 20, mass: 0.9 }}>
            {projects.map((pr, i) => {
              const on = i === active;
              return (
                <motion.button
                  key={pr.id}
                  onClick={() => {
                    setPaused(true);
                    setActive(i);
                  }}
                  aria-label={`Show ${name(pr)}`}
                  aria-current={on}
                  whileHover={{ y: on ? -6 : 0 }}
                  className={`group shrink-0 text-left rounded-[30px] bg-white p-2.5 md:p-3 transition-shadow duration-500 ${on ? "ring-2 ring-accent shadow-[0_34px_70px_-30px_rgba(47,91,232,.55)]" : "ring-1 ring-line shadow-[0_18px_40px_-28px_rgba(27,36,51,.35)]"}`}
                  style={{ width: cardW || 290 }}
                  animate={{ scale: on ? 1 : 0.86, opacity: on ? 1 : 0.6, y: on ? 0 : 12 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  {/* نافذة متصفح تعرض لقطة الموقع */}
                  <span className="block overflow-hidden rounded-[22px] ring-1 ring-line" style={{ background: tints[i % tints.length] }}>
                    <span className="flex items-center gap-1.5 px-3 py-2 bg-white/90 border-b border-line">
                      <i className="w-2 h-2 rounded-full bg-[#ff8b7e]" />
                      <i className="w-2 h-2 rounded-full bg-[#ffd25a]" />
                      <i className="w-2 h-2 rounded-full bg-[#6ddc9a]" />
                      <span className="ml-2 flex-1 truncate rounded-full bg-soft px-3 py-0.5 text-[11px] md:text-xs text-ink/50">{host(pr)}</span>
                    </span>
                    <span className="relative block aspect-[16/10] overflow-hidden">
                      <img src={pr.screenshots?.[0] || pr.image} alt="" draggable={false} className="w-full h-full object-cover object-top transition-transform duration-[1400ms] ease-out group-hover:scale-[1.06]" />
                    </span>
                  </span>
                  <span className="flex items-start justify-between gap-3 px-2.5 pt-3.5 pb-1.5">
                    <span className="min-w-0">
                      <span className="block text-[13px] md:text-sm text-accent font-medium">{pr.category}</span>
                      <span className="block font-display text-xl md:text-[1.7rem] leading-tight truncate">{name(pr)}</span>
                    </span>
                    <span className="font-display text-sm md:text-base text-ink/35 tabular-nums pt-1">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="hidden sm:flex flex-wrap gap-1.5 px-2.5 pb-2 pt-1">
                    {(pr.technologies || []).slice(0, 3).map((t) => (
                      <span key={t} className="rounded-full bg-soft px-2.5 py-0.5 text-xs text-ink/70">
                        {t}
                      </span>
                    ))}
                    {(pr.technologies || []).length > 3 && <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs text-ink/50">+{pr.technologies.length - 3}</span>}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* تفاصيل المشروع النشط */}
        <div className="px-6 md:px-16 lg:px-28 mt-3 md:mt-5 max-w-3xl mx-auto text-center">
          <AnimatePresence mode="wait">
            <motion.p key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="text-base md:text-lg leading-relaxed text-ink/70 line-clamp-2 min-h-[3.2em]">
              {short}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center justify-center gap-2 md:gap-3 mt-3 md:mt-5">
            <button onClick={() => move(-1)} aria-label="Previous project" className="grid place-items-center w-10 h-10 rounded-full bg-white ring-1 ring-line hover:ring-ink transition">
              {arrow(-1)}
            </button>
            {p.demo && (
              <a href={p.demo} target="_blank" rel="noopener noreferrer" className="rounded-full bg-accent text-white px-5 md:px-6 py-2 md:py-2.5 font-medium hover:bg-ink transition-colors">
                Live demo
              </a>
            )}
            {p.detailsUrl && (
              <button onClick={() => navigate(p.detailsUrl)} className="rounded-full bg-white ring-1 ring-line px-5 md:px-6 py-2 md:py-2.5 font-medium hover:ring-ink transition">
                Details
              </button>
            )}
            <button onClick={() => move(1)} aria-label="Next project" className="grid place-items-center w-10 h-10 rounded-full bg-white ring-1 ring-line hover:ring-ink transition">
              {arrow(1)}
            </button>
          </div>
          <div className="flex items-center justify-center gap-1.5 mt-4" role="tablist" aria-label="Choose project">
            {projects.map((pr, i) => (
              <button
                key={pr.id}
                role="tab"
                aria-selected={i === active}
                aria-label={name(pr)}
                onClick={() => {
                  setPaused(true);
                  setActive(i);
                }}
                className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-8 bg-accent" : "w-2.5 bg-ink/20 hover:bg-ink/40"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
