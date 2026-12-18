import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { projects } from "../../components/MyProjectsData";
import { Sheet, SheetTitle, fade } from "../ui";

const n = projects.length;
const AUTO_MS = 5200;
const name = (p) => p.title.split("(")[0].trim();

export default function Projects() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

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
  const short = p.description.length > 170 ? p.description.slice(0, 170).trim() + "…" : p.description;

  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full" data-no-swipe onMouseEnter={() => setPaused(true)}>
        <SheetTitle>Projects</SheetTitle>
        <motion.div variants={fade} className="grid md:grid-cols-[1.25fr_1fr] gap-6 md:gap-14 items-center">
          <div>
            <div className="relative aspect-[16/10] max-h-[30vh] md:max-h-[50vh] w-full overflow-hidden rounded-2xl bg-white ring-1 ring-line shadow-[0_20px_50px_-30px_rgba(27,36,51,.35)]">
              <AnimatePresence mode="popLayout">
                <motion.img
                  key={p.id}
                  src={p.screenshots?.[0] || p.image}
                  alt={`${name(p)} screenshot`}
                  draggable={false}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              </AnimatePresence>
            </div>
            <div className="flex items-center gap-1.5 mt-4" role="tablist" aria-label="Choose project">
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
                  className={`h-1.5 rounded-full transition-all ${i === active ? "w-8 bg-accent" : "w-3 bg-ink/15 hover:bg-ink/30"}`}
                />
              ))}
            </div>
          </div>

          <div>
            <AnimatePresence mode="wait">
              <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <p className="text-base text-accent font-medium">{p.category}</p>
                <h3 className="font-display text-3xl md:text-5xl leading-tight mt-1">{name(p)}</h3>
                <p className="mt-3 text-base md:text-lg leading-relaxed text-ink/70 line-clamp-3">{short}</p>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-2 md:gap-3 mt-4 md:mt-7">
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
              <span className="flex-1" />
              {[-1, 1].map((d) => (
                <button key={d} onClick={() => move(d)} aria-label={d < 0 ? "Previous project" : "Next project"} className="grid place-items-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-white ring-1 ring-line hover:ring-ink transition">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </Sheet>
  );
}
