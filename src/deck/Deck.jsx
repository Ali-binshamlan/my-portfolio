import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { FaHome, FaUser, FaBriefcase, FaLaptopCode, FaCode, FaGraduationCap, FaEnvelope } from "react-icons/fa";
import { DeckContext } from "./context";
import Home from "./slides/Home";
import About from "./slides/About";
import Experience from "./slides/Experience";
import Projects from "./slides/Projects";
import Skills from "./slides/Skills";
import Education from "./slides/Education";
import Contact from "./slides/Contact";
import Loader from "./Loader";

export const slides = [
  { id: "home", label: "Home", icon: FaHome, bg: "#fbfcfe", C: Home },
  { id: "about", label: "About", icon: FaUser, bg: "#e8eeff", C: About },
  { id: "experience", label: "Experience", icon: FaBriefcase, bg: "#fff3d1", C: Experience },
  { id: "projects", label: "Projects", icon: FaLaptopCode, bg: "#e3f6ea", C: Projects },
  { id: "skills", label: "Skills", icon: FaCode, bg: "#ffe6df", C: Skills },
  { id: "education", label: "Education", icon: FaGraduationCap, bg: "#eee9ff", C: Education },
  { id: "contact", label: "Contact", icon: FaEnvelope, bg: "#fbfcfe", C: Contact },
];

const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const idxFromHash = (h) => Math.max(0, slides.findIndex((s) => s.id === h.replace("#", "")));
const BOOT_KEY = "portfolio-booted";
const wasBooted = () => {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
};

// انتقال دائري: القسم الجديد يتّسع كدائرة من أسفل الشاشة (أو من أعلاها عند الرجوع) فوق القسم القديم
const origin = (d) => (d >= 0 ? "100%" : "0%");
const pageV = {
  enter: (d) => ({ clipPath: `circle(0% at 50% ${origin(d)})` }),
  center: (d) => ({ clipPath: `circle(150% at 50% ${origin(d)})`, transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] } }),
  exit: (d) => ({ y: d * -36, transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] } }),
};

export default function Deck() {
  const location = useLocation();
  const initial = idxFromHash(location.hash);
  const [[index, dir], setPage] = useState([initial, 0]);
  const [booted, setBooted] = useState(wasBooted);
  const [ready, setReady] = useState(wasBooted);
  const indexRef = useRef(initial);
  const busy = useRef(false);

  const go = useCallback(
    (to) => {
      if (!booted || busy.current || to < 0 || to >= slides.length || to === indexRef.current) return;
      busy.current = true;
      setTimeout(() => (busy.current = false), 1000);
      setPage([to, to > indexRef.current ? 1 : -1]);
      indexRef.current = to;
    },
    [booted]
  );

  const finishBoot = useCallback(() => {
    // يظهر المجسّم في الهيرو بعد أن تتلاشى شاشة التحميل، فلا يظهر مجسّمان معاً
    setTimeout(() => setReady(true), 650);
    setTimeout(() => setBooted(true), 800);
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      /* لا مشكلة */
    }
  }, []);

  useEffect(() => {
    window.history.replaceState(null, "", `/#${slides[index].id}`);
  }, [index]);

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
  const pct = Math.round((index / (slides.length - 1)) * 100);

  return (
    <DeckContext.Provider value={{ go, index, ready }}>
      <div className="fixed inset-0 overflow-hidden text-ink transition-colors duration-500" style={{ background: cur.bg }}>
        <AnimatePresence custom={dir} initial={false}>
          <motion.section key={cur.id} id={cur.id} custom={dir} variants={pageV} initial="enter" animate="center" exit="exit" className="absolute inset-0" style={{ background: cur.bg }}>
            <Current />
          </motion.section>
        </AnimatePresence>

        {/* الشريط العلوي */}
        <header className="fixed top-5 md:top-6 inset-x-6 md:inset-x-10 z-50 flex items-center justify-between gap-4">
          <button onClick={() => go(0)} aria-label="Go to home" className="flex items-center gap-3">
            <img src="/avatar-nav.jpg" alt="" className="w-10 h-10 rounded-full object-cover" />
            <span className="font-semibold text-lg tracking-tight">Ali Bin Shamlan</span>
          </button>
          <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
            {slides.map((s, i) => (
              <button key={s.id} onClick={() => go(i)} aria-current={i === index ? "page" : undefined} className="relative px-4 py-2 text-[15px] text-ink/60 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:font-medium">
                {s.label}
                {i === index && <motion.span layoutId="nav-dot" className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 w-1.5 h-1.5 rounded-full bg-accent" />}
              </button>
            ))}
          </nav>
          <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full bg-ink text-white px-5 py-2 text-sm md:text-base font-medium hover:bg-accent transition-colors">
            Résumé
          </a>
        </header>

        {/* كبسولة التقدم (سطح المكتب): تمتلئ مع الانتقال بين الأقسام وتعرض النسبة */}
        <div className="hidden md:flex fixed bottom-7 left-10 z-40 items-center" role="progressbar" aria-label="Progress through the site" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="relative h-11 w-44 rounded-full bg-white/80 ring-1 ring-line overflow-hidden">
            <motion.div className="absolute inset-y-0 left-0 min-w-[3.6rem] rounded-full bg-accent flex items-center justify-end pr-3.5" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}>
              <span className="text-sm font-medium tabular-nums text-white">{pct}%</span>
            </motion.div>
          </div>
        </div>

        {/* أسهم التنقل أسفل اليمين (سطح المكتب) */}
        <div className="hidden md:flex fixed bottom-7 right-10 z-40 items-center gap-4">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => go(index + d)}
              disabled={index + d < 0 || index + d >= slides.length}
              aria-label={d < 0 ? "Previous section" : "Next section"}
              className="grid place-items-center w-11 h-11 rounded-full bg-white ring-1 ring-line hover:ring-ink disabled:opacity-30 transition"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>

        {/* شريط سفلي (الجوال) */}
        <nav aria-label="Sections" className="md:hidden fixed bottom-4 inset-x-4 z-50 rounded-full bg-white/95 backdrop-blur ring-1 ring-line" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <ul className="grid grid-cols-7">
            {slides.map((s, i) => {
              const Icon = s.icon;
              const on = i === index;
              return (
                <li key={s.id}>
                  <button onClick={() => go(i)} aria-label={s.label} aria-current={on ? "page" : undefined} className="w-full grid place-items-center py-2.5">
                    <span className={`grid place-items-center w-9 h-9 rounded-full ${on ? "bg-accent text-white" : "text-ink/45"}`}>
                      <Icon size={14} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <AnimatePresence>{!booted && <Loader onDone={finishBoot} />}</AnimatePresence>
      </div>
    </DeckContext.Provider>
  );
}
