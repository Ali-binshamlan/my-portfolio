import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { FaHome, FaUser, FaBriefcase, FaLaptopCode, FaCode, FaGraduationCap, FaEnvelope, FaDownload } from "react-icons/fa";
import { DeckContext } from "./context";
import Home from "./slides/Home";
import About from "./slides/About";
import Experience from "./slides/Experience";
import Projects from "./slides/Projects";
import Skills from "./slides/Skills";
import Education from "./slides/Education";
import Contact from "./slides/Contact";
import Loader from "./Loader";

// tone: blue = لوحة زرقاء بخطوط بيضاء، paper = ورق أبيض بخطوط كحلية
export const slides = [
  { id: "home", label: "Home", icon: FaHome, tone: "blue", C: Home },
  { id: "about", label: "About", icon: FaUser, tone: "paper", C: About },
  { id: "experience", label: "Experience", icon: FaBriefcase, tone: "paper", C: Experience },
  { id: "projects", label: "Projects", icon: FaLaptopCode, tone: "paper", C: Projects },
  { id: "skills", label: "Skills", icon: FaCode, tone: "paper", C: Skills },
  { id: "education", label: "Education", icon: FaGraduationCap, tone: "paper", C: Education },
  { id: "contact", label: "Contact", icon: FaEnvelope, tone: "blue", C: Contact },
];

const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const idxFromHash = (h) => Math.max(0, slides.findIndex((s) => s.id === h.replace("#", "")));
const SWAP_MS = 560;
const BOOT_KEY = "portfolio-booted";
const wasBooted = () => {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
};

// انتقال بين اللوحات: لوحة كحلية تمسح الشاشة بحافة برتقالية ويظهر رقم اللوحة واسمها
function Wipe({ wipe, onEnd }) {
  if (!wipe) return null;
  return (
    <motion.div
      key={wipe.k}
      aria-hidden
      className="fixed inset-0 z-[60] pointer-events-none bg-ink"
      initial={{ x: "-101%" }}
      animate={{ x: ["-101%", "0%", "0%", "101%"] }}
      transition={{ duration: 1.05, times: [0, 0.4, 0.58, 1], ease: "easeInOut" }}
      onAnimationComplete={onEnd}
    >
      <span className="absolute right-0 inset-y-0 w-2 bg-signal" />
      <p className="absolute left-6 md:left-16 bottom-10 md:bottom-14 text-white">
        <span className="block font-mono text-base md:text-xl opacity-70">Sheet {wipe.no} of {slides.length}</span>
        <span className="block font-display text-[clamp(4rem,14vw,12rem)] leading-[0.85]">{wipe.label}</span>
      </p>
    </motion.div>
  );
}

// الإطار الخارجي للوحة: أربعة خطوط تُرسم عند الدخول
function Frame({ id }) {
  const line = "absolute bg-current";
  const t = { duration: 0.8, ease: "easeOut", delay: 0.55 };
  return (
    <div key={id} aria-hidden className="pointer-events-none absolute inset-3 md:inset-4">
      <motion.span className={`${line} top-0 left-0 right-0 h-[2px] origin-left`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={t} />
      <motion.span className={`${line} bottom-0 left-0 right-0 h-[2px] origin-right`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={t} />
      <motion.span className={`${line} top-0 bottom-0 left-0 w-[2px] origin-bottom`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={t} />
      <motion.span className={`${line} top-0 bottom-0 right-0 w-[2px] origin-top`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={t} />
    </div>
  );
}

export default function Deck() {
  const location = useLocation();
  const initial = idxFromHash(location.hash);
  const [index, setIndex] = useState(initial); // اللوحة المختارة
  const [shown, setShown] = useState(initial); // اللوحة المعروضة (تتبدّل خلف الأنيميشن)
  const [wipe, setWipe] = useState(null);
  const [booted, setBooted] = useState(wasBooted);
  const [ready, setReady] = useState(wasBooted);
  const indexRef = useRef(initial);
  const busy = useRef(false);

  const go = useCallback(
    (to) => {
      if (!booted || busy.current || to < 0 || to >= slides.length || to === indexRef.current) return;
      busy.current = true;
      indexRef.current = to;
      setIndex(to);
      setWipe({ k: Date.now(), label: slides[to].label, no: to + 1 });
      setTimeout(() => setShown(to), SWAP_MS);
      setTimeout(() => (busy.current = false), 1150);
    },
    [booted]
  );

  const finishBoot = useCallback(() => {
    setReady(true);
    setTimeout(() => setBooted(true), 900);
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      /* لا مشكلة */
    }
  }, []);

  useEffect(() => {
    window.history.replaceState(null, "", `/#${slides[shown].id}`);
  }, [shown]);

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

  const cur = slides[shown];
  const Current = cur.C;
  const blue = cur.tone === "blue";
  const fg = blue ? "text-white" : "text-ink";

  return (
    <DeckContext.Provider value={{ go, index: shown, ready }}>
      <div className={`fixed inset-0 overflow-hidden ${blue ? "grid-blue" : "grid-paper"} ${fg}`}>
        <section key={cur.id} id={cur.id} className="absolute inset-0">
          <Current />
        </section>
        <Frame id={cur.id} />
        <Wipe wipe={wipe} onEnd={() => setWipe(null)} />

        {/* الشريط العلوي */}
        <header className="fixed top-6 md:top-7 inset-x-6 md:inset-x-10 z-50 flex items-center justify-between gap-4">
          <button onClick={() => go(0)} aria-label="Go to home" className="flex items-center gap-3 text-left">
            <img src="/avatar-nav.jpg" alt="" className={`w-10 h-10 object-cover border-2 ${blue ? "border-white" : "border-ink"}`} />
            <span className="font-display text-2xl leading-none">
              Ali Bin Shamlan
            </span>
          </button>
          <nav aria-label="Main" className="hidden lg:flex items-center gap-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-current={i === index ? "page" : undefined}
                className="relative px-3.5 py-1.5 text-[15px] font-medium opacity-75 hover:opacity-100 aria-[current=page]:opacity-100"
              >
                {s.label}
                {i === index && <motion.span layoutId="tab-line" className="absolute left-2 right-2 -bottom-0.5 h-[3px] bg-signal" />}
              </button>
            ))}
          </nav>
          <a
            href={CV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-signal text-white px-4 py-2 text-sm md:text-base font-semibold border-2 border-signal hover:bg-ink hover:border-ink transition-colors"
          >
            <FaDownload size={12} /> CV
          </a>
        </header>

        {/* إطار العنوان: يعرض رقم اللوحة ويتنقل بينها (سطح المكتب) */}
        <div className={`hidden md:flex fixed bottom-7 right-10 z-40 border-2 ${blue ? "border-white bg-blueprint" : "border-ink bg-vellum"}`}>
          <div className="px-4 py-2 border-r-2 border-current">
            <p className="font-mono text-xs opacity-70">Drawn by</p>
            <p className="font-display text-xl leading-tight">Ali Bin Shamlan</p>
          </div>
          <div className="px-4 py-2 border-r-2 border-current min-w-[9.5rem]">
            <p className="font-mono text-xs opacity-70">Sheet {index + 1} of {slides.length}</p>
            <p className="font-display text-xl leading-tight">{slides[index].label}</p>
          </div>
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => go(index + d)}
              disabled={index + d < 0 || index + d >= slides.length}
              aria-label={d < 0 ? "Previous sheet" : "Next sheet"}
              className="grid place-items-center w-14 border-l-2 first:border-l-0 border-current hover:bg-signal hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit transition-colors"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden style={{ transform: d < 0 ? "scaleX(-1)" : "none" }}>
                <path d="M3 12h17M14 6l6 6-6 6" />
              </svg>
            </button>
          ))}
        </div>

        {/* سطح المكتب: تلميح التنقل */}
        <p className="hidden md:block fixed bottom-9 left-10 z-40 font-mono text-sm opacity-70">Scroll, swipe or use ← →</p>

        {/* شريط سفلي (الجوال) */}
        <nav aria-label="Sections" className={`md:hidden fixed bottom-5 inset-x-5 z-50 border-2 ${blue ? "border-white bg-blueprint" : "border-ink bg-vellum"}`} style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <ul className="grid grid-cols-7">
            {slides.map((s, i) => {
              const Icon = s.icon;
              const on = i === index;
              return (
                <li key={s.id}>
                  <button onClick={() => go(i)} aria-label={s.label} aria-current={on ? "page" : undefined} className={`w-full grid place-items-center py-3 ${on ? "bg-signal text-white" : "opacity-75"}`}>
                    <Icon size={14} />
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
