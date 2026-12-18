import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaArrowRight, FaRocket, FaExternalLinkAlt } from "react-icons/fa";
import { projects } from "../../components/MyProjectsData";
import { SlideShell, SlideTitle, GiantWord, Chip, rise } from "../ui";

const TINTS = ["#a599ff", "#f7c9bb", "#d9d4ff", "#cfc8ff", "#f5b9a8", "#b9b0ff", "#e5e1ff", "#f9d5c9", "#c3bbff", "#dcd7ff"];
const n = projects.length;

export default function Projects() {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const boxRef = useRef(null);
  const [boxW, setBoxW] = useState(1000);
  const [vh, setVh] = useState(typeof window !== "undefined" ? window.innerHeight : 800);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBoxW(e.contentRect.width));
    ro.observe(boxRef.current);
    const onR = () => setVh(window.innerHeight);
    window.addEventListener("resize", onR);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", onR);
    };
  }, []);

  // تشغيل تلقائي يتوقف عند تفاعل المستخدم
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setActive((a) => (a + 1) % n), 5200);
    return () => clearInterval(id);
  }, [paused]);

  const move = (d) => {
    setPaused(true);
    setActive((a) => (a + d + n) % n);
  };

  // الأسهم يسار/يمين تتنقل بين المشاريع بدل الشرائح
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.stopPropagation();
      move(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  const mobile = boxW < 640;
  const W = mobile ? Math.min(250, boxW * 0.68) : Math.min(340, Math.max(230, vh * 0.36));
  const gap = 22;
  const x = boxW / 2 - W / 2 - active * (W + gap);
  const p = projects[active];
  const short = p.description.length > 175 ? p.description.slice(0, 175).trim() + "…" : p.description;

  return (
    <>
      <GiantWord className="top-[26%]" color="rgba(165,153,255,.16)">Projects · Projects</GiantWord>
      <SlideShell className="!px-0">
        <div className="max-w-7xl mx-auto w-full px-5 md:px-14 lg:px-20">
          <div className="flex items-end justify-between gap-4">
            <SlideTitle no="04" label="Projects">
              Featured <em className="text-lilac">projects</em>
            </SlideTitle>
            <motion.p variants={rise} className="hidden sm:block font-display text-4xl mb-6 text-ink">
              {String(active + 1).padStart(2, "0")}
              <span className="text-lg opacity-60"> / {String(n).padStart(2, "0")}</span>
            </motion.p>
          </div>
        </div>

        {/* الشريط الدوّار */}
        <motion.div variants={rise} ref={boxRef} data-no-swipe data-hwheel className="relative w-full overflow-hidden py-3" onMouseEnter={() => setPaused(true)}>
          <motion.div
            className="flex"
            style={{ gap }}
            animate={{ x }}
            transition={{ type: "spring", stiffness: 140, damping: 24 }}
            drag="x"
            dragConstraints={{ left: x, right: x }}
            dragElastic={0.25}
            onDragEnd={(_, i) => (Math.abs(i.offset.x) > 60 || Math.abs(i.velocity.x) > 400) && move(i.offset.x < 0 ? 1 : -1)}
          >
            {projects.map((pr, i) => {
              const on = i === active;
              return (
                <motion.button
                  key={pr.id}
                  type="button"
                  onClick={() => (on ? navigate(pr.detailsUrl) : move(i - active))}
                  aria-label={pr.title}
                  animate={{ scale: on ? 1 : 0.86, opacity: on ? 1 : 0.7, y: on ? -6 : 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  style={{ width: W }}
                  className="shrink-0 text-left"
                >
                  <div className="overflow-hidden rounded-[2rem] bg-white ring-1 ring-ink/10" style={{ boxShadow: on ? "0 22px 40px -18px rgba(102,95,156,.55)" : "none" }}>
                    <div className="relative overflow-hidden" style={{ height: W * 0.6, background: TINTS[i % TINTS.length] }}>
                      <img
                        src={pr.screenshots?.[0] || pr.image}
                        alt=""
                        loading="lazy"
                        draggable={false}
                        className="absolute left-1/2 top-[10%] w-[84%] h-[96%] -translate-x-1/2 object-cover object-top rounded-t-xl ring-1 ring-ink/20"
                      />
                      <span className="absolute top-3 left-3 px-3 py-0.5 rounded-full bg-ink text-white italic font-semibold text-xs">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="px-5 py-3.5">
                      <p className="font-display text-xl md:text-2xl leading-tight truncate">{pr.title.split("(")[0].trim()}</p>
                      <p className="italic font-semibold text-sm md:text-base text-coral truncate">{pr.category}</p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>

        {/* تفاصيل المشروع النشط */}
        <div className="max-w-5xl mx-auto w-full px-5 md:px-14 mt-2 md:mt-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              <p className="text-sm md:text-lg text-ink/85 leading-snug line-clamp-3 md:line-clamp-2 max-w-3xl mx-auto">{short}</p>
              <div className="flex flex-wrap justify-center gap-1.5 md:gap-2 mt-2 md:mt-3">
                {p.technologies?.slice(0, mobile ? 4 : 6).map((t) => (
                  <Chip key={t}>
                    {t}
                  </Chip>
                ))}
              </div>
              <div className="flex flex-wrap justify-center items-center gap-3 mt-3 md:mt-4">
                <button
                  onClick={() => move(-1)}
                  aria-label="Previous project"
                  className="grid place-items-center w-11 h-11 rounded-full bg-white ring-1 ring-ink/20 hover:bg-lilac transition-colors"
                >
                  <FaArrowLeft size={13} />
                </button>
                {p.demo && (
                  <a
                    href={p.demo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-coral text-white font-semibold text-base md:text-lg hover:bg-ink transition-colors"
                  >
                    <FaRocket size={13} /> Live Demo
                  </a>
                )}
                {p.detailsUrl && (
                  <button
                    onClick={() => navigate(p.detailsUrl)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-ink text-white font-semibold text-base md:text-lg hover:bg-deep transition-colors"
                  >
                    Details <FaExternalLinkAlt size={11} />
                  </button>
                )}
                <button
                  onClick={() => move(1)}
                  aria-label="Next project"
                  className="grid place-items-center w-11 h-11 rounded-full bg-white ring-1 ring-ink/20 hover:bg-lilac transition-colors"
                >
                  <FaArrowRight size={13} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </SlideShell>
    </>
  );
}
