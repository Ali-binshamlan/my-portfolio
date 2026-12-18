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
import Loader from "./Loader";

export const slides = [
  { id: "home", label: "Home", icon: FaHome, bg: "#fbfaff", C: Home },
  { id: "about", label: "About", icon: FaUser, bg: "#a599ff", C: About },
  { id: "experience", label: "Experience", icon: FaBriefcase, bg: "#f1eeff", C: Experience },
  { id: "projects", label: "Projects", icon: FaLaptopCode, bg: "#fbfaff", C: Projects },
  { id: "skills", label: "Skills", icon: FaCode, bg: "#a599ff", C: Skills },
  { id: "education", label: "Education", icon: FaGraduationCap, bg: "#f1eeff", C: Education },
  { id: "contact", label: "Contact", icon: FaEnvelope, bg: "#665f9c", C: Contact },
];

const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const idxFromHash = (h) => Math.max(0, slides.findIndex((s) => s.id === h.replace("#", "")));

const COLS = ["#3a3a3a", "#665f9c", "#a599ff", "#f46844", "#a599ff", "#665f9c", "#3a3a3a"];
const SWAP_MS = 640;
const BOOT_KEY = "portfolio-booted";
const wasBooted = () => {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
};

// ستارة الانتقال: أعمدة ملوّنة تصعد وتغطي الشاشة ثم تكمل للأعلى، واسم القسم في الوسط
function Curtain({ wipe, onEnd }) {
  if (!wipe) return null;
  return (
    <div key={wipe.k} aria-hidden className="fixed inset-0 z-[60] pointer-events-none flex">
      {COLS.map((c, i) => (
        <motion.div
          key={i}
          className="h-full flex-1"
          style={{ background: c }}
          initial={{ y: "101%" }}
          animate={{ y: ["101%", "0%", "0%", "-101%"] }}
          transition={{ duration: 1.12, times: [0, 0.42, 0.58, 1], ease: "easeInOut", delay: i * 0.045 }}
          onAnimationComplete={i === COLS.length - 1 ? onEnd : undefined}
        />
      ))}
      <motion.p
        className="absolute inset-0 grid place-items-center font-display text-white text-[clamp(3rem,12vw,10rem)] leading-none"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: [0, 1, 1, 0], y: [30, 0, 0, -30] }}
        transition={{ duration: 1.12, times: [0.3, 0.46, 0.56, 0.72], delay: 0.1 }}
      >
        {wipe.label}
      </motion.p>
    </div>
  );
}

function Logo({ onClick }) {
  return (
    <button onClick={onClick} aria-label="Go to home" className="flex items-center gap-2.5 rounded-full bg-white/90 backdrop-blur ring-1 ring-ink/15 pl-1 pr-4 py-1">
      <img src="/avatar-nav.jpg" alt="" className="w-9 h-9 rounded-full object-cover" />
      <span className="font-display text-ink leading-none text-lg">
        Ali<span className="text-coral">.</span>
        <span className="hidden sm:inline"> Bin Shamlan</span>
      </span>
    </button>
  );
}

export default function Deck() {
  const location = useLocation();
  const initial = idxFromHash(location.hash);
  const [index, setIndex] = useState(initial); // القسم المختار (للتنقل)
  const [shown, setShown] = useState(initial); // القسم المعروض فعلاً (يتبدّل خلف الستارة)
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
      setWipe({ k: Date.now(), label: slides[to].label });
      setTimeout(() => setShown(to), SWAP_MS);
      setTimeout(() => (busy.current = false), 1250);
    },
    [booted]
  );

  const finishBoot = useCallback(() => {
    setReady(true); // يظهر المجسّم في الهيرو مع رفع الستارة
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
  const pad = (n) => String(n).padStart(2, "0");
  const darkBg = cur.id === "contact";

  return (
    <DeckContext.Provider value={{ go, index: shown, ready }}>
      <div className="fixed inset-0 overflow-hidden" style={{ background: cur.bg, color: darkBg ? "#fff" : "#3a3a3a" }}>
        <section key={cur.id} id={cur.id} className="absolute inset-0">
          <Current />
        </section>

        <Curtain wipe={wipe} onEnd={() => setWipe(null)} />

        {/* الشريط العلوي */}
        <header className="fixed top-3 md:top-4 inset-x-3 md:inset-x-6 z-50 flex items-center justify-between gap-3">
          <Logo onClick={() => go(0)} />
          <nav aria-label="Main" className="hidden md:flex items-center gap-0.5 rounded-full bg-white/90 backdrop-blur ring-1 ring-ink/15 p-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-current={i === index ? "page" : undefined}
                className={`relative px-4 py-1.5 rounded-full text-[15px] font-semibold transition-colors ${i === index ? "text-white" : "text-ink/70 hover:text-ink"}`}
              >
                {i === index && <motion.span layoutId="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative">{s.label}</span>
              </button>
            ))}
          </nav>
          <a
            href={CV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-coral text-white px-4 py-2 text-sm md:text-base font-semibold hover:bg-ink transition-colors"
          >
            <FaDownload size={12} /> CV
          </a>
        </header>

        {/* عدّاد وأسهم (سطح المكتب) */}
        <div className="hidden md:flex fixed bottom-5 inset-x-8 z-40 items-end justify-between pointer-events-none">
          <div className="font-display leading-none" style={{ color: darkBg ? "#fff" : "#3a3a3a" }}>
            <span className="text-5xl">{pad(index + 1)}</span>
            <span className="text-xl opacity-60"> / {pad(slides.length)}</span>
          </div>
          <div className="flex items-center gap-3 pointer-events-auto">
            <span className="italic font-semibold text-sm opacity-70 mr-1">scroll · swipe · ← →</span>
            {[
              { d: -1, icon: FaArrowLeft, label: "Previous" },
              { d: 1, icon: FaArrowRight, label: "Next" },
            ].map(({ d, icon: Icon, label }) => (
              <button
                key={label}
                onClick={() => go(index + d)}
                aria-label={label}
                disabled={index + d < 0 || index + d >= slides.length}
                className="grid place-items-center w-12 h-12 rounded-full bg-white text-ink ring-1 ring-ink/15 hover:bg-lilac disabled:opacity-35 transition-colors"
              >
                <Icon />
              </button>
            ))}
          </div>
        </div>

        {/* شريط سفلي (الجوال) */}
        <nav aria-label="Sections" className="md:hidden fixed bottom-3 inset-x-3 z-50 rounded-full bg-white/95 backdrop-blur ring-1 ring-ink/15" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <ul className="grid grid-cols-7 px-1">
            {slides.map((s, i) => {
              const Icon = s.icon;
              const on = i === index;
              return (
                <li key={s.id}>
                  <button onClick={() => go(i)} aria-label={s.label} aria-current={on ? "page" : undefined} className="w-full grid place-items-center py-2">
                    <motion.span animate={{ scale: on ? 1.1 : 1 }} className={`grid place-items-center w-9 h-9 rounded-full ${on ? "bg-ink text-white" : "text-ink/55"}`}>
                      <Icon size={14} />
                    </motion.span>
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
