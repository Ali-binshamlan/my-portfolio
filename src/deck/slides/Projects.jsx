import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { projects } from "../../components/MyProjectsData";
import { Sheet, fade, Crop, SheetTitle } from "../ui";

const n = projects.length;
const AUTO_MS = 5200;
const name = (p) => p.title.split("(")[0].trim();

export default function Projects() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const stamp = useRef(0);

  // تشغيل تلقائي: ينتقل بين المشاريع ويتوقف عند تفاعل الزائر
  useEffect(() => {
    if (paused) return;
    stamp.current = Date.now();
    const id = setTimeout(() => setActive((a) => (a + 1) % n), AUTO_MS);
    return () => clearTimeout(id);
  }, [active, paused]);

  const move = (d) => {
    setPaused(true);
    setActive((a) => (a + d + n) % n);
  };
  const pick = (i) => {
    setPaused(true);
    setActive(i);
  };

  // الأسهم يسار/يمين تتنقل بين المشاريع بدل اللوحات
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
  const short = p.description.length > 210 ? p.description.slice(0, 210).trim() + "…" : p.description;

  return (
    <Sheet>
      <div className="max-w-[1400px] mx-auto w-full" data-no-swipe>
        <div className="flex items-end justify-between gap-4">
          <SheetTitle small className="!mb-3 md:!mb-5">Projects</SheetTitle>
          <div className="flex items-center gap-3 mb-3 md:mb-5">
            <p className="font-mono text-sm md:text-base opacity-80 mr-1">
              {active + 1} of {n}
            </p>
            {[-1, 1].map((d) => (
              <button key={d} onClick={() => move(d)} aria-label={d < 0 ? "Previous project" : "Next project"} className="grid place-items-center w-10 h-10 border-2 border-ink hover:bg-ink hover:text-white transition-colors">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
                  <path d="M3 12h17M14 6l6 6-6 6" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-[0.8fr_1.6fr] gap-4 md:gap-10 items-start" onMouseEnter={() => setPaused(true)}>
          {/* فهرس المشاريع: صفوف مسطّرة، والنشط يتعبّأ شريطه مع الوقت */}
          <ol className="hidden md:block border-t-2 border-ink" aria-label="Projects index">
            {projects.map((pr, i) => {
              const on = i === active;
              return (
                <li key={pr.id} className="border-b border-ink/30">
                  <button onClick={() => pick(i)} aria-current={on ? "true" : undefined} className={`relative w-full flex items-baseline gap-3 py-[5px] text-left transition-colors ${on ? "text-signal" : "hover:text-blueprint"}`}>
                    <span className="font-mono text-sm w-6 shrink-0 opacity-70">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-xl lg:text-[1.65rem] leading-none flex-1 truncate">{name(pr)}</span>
                    <span className="font-mono text-xs opacity-60 truncate max-w-[9rem]">{pr.category}</span>
                    {on && !paused && (
                      <motion.span key={`bar-${active}`} className="absolute left-0 bottom-0 h-[3px] bg-signal" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: AUTO_MS / 1000, ease: "linear" }} />
                    )}
                    {on && paused && <span className="absolute left-0 bottom-0 h-[3px] w-full bg-signal" />}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* لوحة المعاينة */}
          <div>
            <div className="relative text-ink">
              <div className="relative border-2 border-ink bg-white aspect-[16/9.2] max-h-[32vh] md:max-h-[40vh] w-full overflow-hidden">
                <AnimatePresence mode="popLayout">
                  <motion.img
                    key={p.id}
                    src={p.screenshots?.[0] || p.image}
                    alt={`${name(p)} screenshot`}
                    draggable={false}
                    initial={{ clipPath: "inset(0 100% 0 0)" }}
                    animate={{ clipPath: "inset(0 0% 0 0)" }}
                    exit={{ opacity: 1 }}
                    transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                </AnimatePresence>
              </div>
              <Crop />
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="mt-3 md:mt-4">
                <div className="flex flex-wrap items-baseline gap-x-4">
                  <h3 className="font-display text-3xl md:text-5xl leading-none">{name(p)}</h3>
                  <p className="font-mono text-sm text-signal font-medium">{p.category}</p>
                </div>
                <p className="mt-1.5 max-w-3xl text-sm md:text-lg leading-snug line-clamp-2 md:line-clamp-2">{short}</p>
                <p className="mt-1.5 font-mono text-xs md:text-sm opacity-75 line-clamp-1">{p.technologies?.join(", ")}</p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-2.5 mt-3 md:mt-4">
              {p.demo && (
                <a href={p.demo} target="_blank" rel="noopener noreferrer" className="px-4 md:px-5 py-2 md:py-2.5 bg-signal text-white font-semibold border-2 border-signal hover:bg-ink hover:border-ink transition-colors">
                  Live demo
                </a>
              )}
              {p.detailsUrl && (
                <button onClick={() => navigate(p.detailsUrl)} className="px-4 md:px-5 py-2 md:py-2.5 font-semibold border-2 border-ink hover:bg-ink hover:text-white transition-colors">
                  Case details
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
