import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { FaHome, FaUser, FaBriefcase, FaLaptopCode, FaCode, FaGraduationCap, FaEnvelope, FaArrowLeft, FaArrowRight, FaDownload } from "react-icons/fa";
import { DeckContext } from "./context";
import Home from "./slides/Home";
import About from "./slides/About";
import Experience from "./slides/Experience";
import Projects from "./slides/Projects";
import Skills from "./slides/Skills";
import Education from "./slides/Education";
import Contact from "./slides/Contact";

export const slides = [
  { id: "home", label: "Home", icon: FaHome, bg: "#fff3d6", C: Home },
  { id: "about", label: "About", icon: FaUser, bg: "#3d9bff", C: About },
  { id: "experience", label: "Experience", icon: FaBriefcase, bg: "#ffd23f", C: Experience },
  { id: "projects", label: "Projects", icon: FaLaptopCode, bg: "#5cc24a", C: Projects },
  { id: "skills", label: "Skills", icon: FaCode, bg: "#ff7a2f", C: Skills },
  { id: "education", label: "Education", icon: FaGraduationCap, bg: "#cfe7ff", C: Education },
  { id: "contact", label: "Contact", icon: FaEnvelope, bg: "#fff3d6", C: Contact },
];

const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const idxFromHash = (h) => Math.max(0, slides.findIndex((s) => s.id === h.replace("#", "")));

const slideV = {
  enter: (d) => ({ x: d > 0 ? "100%" : d < 0 ? "-100%" : 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d) => ({ x: d > 0 ? "-35%" : "35%", opacity: 0.5 }),
};

function Logo({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Go to home"
      className="flex items-center gap-2.5 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] pl-1 pr-4 py-1"
    >
      <img src="/avatar-nav.jpg" alt="" className="w-9 h-9 rounded-full object-cover border-2 border-ink" />
      <span className="font-display font-semibold text-ink leading-none">
        Ali<span className="text-coral">.</span>
        <span className="hidden sm:inline"> Bin Shamlan</span>
      </span>
    </button>
  );
}

export default function Deck() {
  const location = useLocation();
  const initial = idxFromHash(location.hash);
  const [[index, dir], setPage] = useState([initial, 0]);
  const indexRef = useRef(initial);
  const busy = useRef(false);

  const go = useCallback((to) => {
    if (busy.current || to < 0 || to >= slides.length || to === indexRef.current) return;
    busy.current = true;
    setTimeout(() => (busy.current = false), 850);
    setPage([to, to > indexRef.current ? 1 : -1]);
    indexRef.current = to;
  }, []);

  useEffect(() => {
    window.history.replaceState(null, "", `/#${slides[index].id}`);
  }, [index]);

  // العجلة والكيبورد واللمس
  useEffect(() => {
    const onWheel = (e) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (horizontal && e.target.closest?.("[data-hwheel]")) return;
      const d = horizontal ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 40) return;
      go(indexRef.current + (d > 0 ? 1 : -1));
    };
    const onKey = (e) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) go(indexRef.current + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(indexRef.current - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(slides.length - 1);
    };
    let start = null;
    const onStart = (e) => {
      start = e.target.closest?.("[data-no-swipe]") ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onEnd = (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      start = null;
      const main = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(main) > 60) go(indexRef.current + (main < 0 ? 1 : -1));
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [go]);

  const cur = slides[index];
  const Current = cur.C;
  const pad = (n) => String(n).padStart(2, "0");

  return (
    <DeckContext.Provider value={{ go, index }}>
      <div className="fixed inset-0 overflow-hidden" style={{ background: cur.bg }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.section
            key={cur.id}
            id={cur.id}
            custom={dir}
            variants={slideV}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 90, damping: 21, mass: 0.9 }}
            className="absolute inset-0 text-ink"
            style={{ background: cur.bg }}
          >
            <Current />
          </motion.section>
        </AnimatePresence>

        {/* الشريط العلوي */}
        <header className="fixed top-3 md:top-4 inset-x-3 md:inset-x-6 z-50 flex items-center justify-between gap-3">
          <Logo onClick={() => go(0)} />
          <nav aria-label="Main" className="hidden md:flex items-center gap-1 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] p-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-current={i === index ? "page" : undefined}
                className={`relative px-4 py-1.5 rounded-full font-display font-semibold text-[15px] transition-colors ${i === index ? "text-white" : "text-ink/70 hover:text-ink"}`}
              >
                {i === index && (
                  <motion.span layoutId="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} className="absolute inset-0 rounded-full bg-coral" />
                )}
                <span className="relative">{s.label}</span>
              </button>
            ))}
          </nav>
          <a
            href={CV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-sun border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] px-4 py-2 font-display font-semibold text-sm md:text-base text-ink active:translate-y-1 transition"
          >
            <FaDownload size={12} /> CV
          </a>
        </header>

        {/* عدّاد وأسهم (سطح المكتب) */}
        <div className="hidden md:flex fixed bottom-5 inset-x-8 z-40 items-end justify-between pointer-events-none">
          <div className="font-display font-bold text-ink leading-none">
            <span className="text-5xl">{pad(index + 1)}</span>
            <span className="text-xl opacity-60"> / {pad(slides.length)}</span>
          </div>
          <div className="flex items-center gap-4 pointer-events-auto">
            <span className="font-display font-semibold text-sm text-ink/70 bg-white/70 rounded-full px-3 py-1">scroll · swipe · ← →</span>
            {[
              { d: -1, icon: FaArrowLeft, label: "Previous" },
              { d: 1, icon: FaArrowRight, label: "Next" },
            ].map(({ d, icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => go(index + d)}
                aria-label={label}
                disabled={index + d < 0 || index + d >= slides.length}
                className="grid place-items-center w-12 h-12 rounded-full bg-white border-[3px] border-ink shadow-[0_5px_0_#1f3a5f] text-ink disabled:opacity-35 active:translate-y-1 transition"
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>

        {/* شريط سفلي (الجوال) */}
        <nav aria-label="Sections" className="md:hidden fixed bottom-3 inset-x-3 z-50 rounded-2xl bg-white border-[3px] border-ink shadow-[0_5px_0_#1f3a5f]" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <ul className="grid grid-cols-7">
            {slides.map((s, i) => {
              const Icon = s.icon;
              const on = i === index;
              return (
                <li key={s.id}>
                  <button onClick={() => go(i)} aria-label={s.label} aria-current={on ? "page" : undefined} className="w-full grid place-items-center py-2.5">
                    <motion.span
                      animate={{ y: on ? -8 : 0, scale: on ? 1.12 : 1 }}
                      className={`grid place-items-center w-9 h-9 rounded-xl ${on ? "bg-coral text-white shadow-[0_4px_0_#a8420a]" : "text-ink/55"}`}
                    >
                      <Icon size={15} />
                    </motion.span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </DeckContext.Provider>
  );
}
