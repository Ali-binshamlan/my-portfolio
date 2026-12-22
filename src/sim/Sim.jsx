import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { TbArrowLeft, TbArrowRight, TbExternalLink } from "react-icons/tb";
import { projects } from "../components/MyProjectsData";
import { screens } from "./screens";
import { sim, travel } from "./director";
import { HH, layout } from "./layout";
import Boundary from "./Boundary";

const World = lazy(() => import("./World"));
const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const EMAIL = "alishamlan47@gmail.com";
const LAST = projects.length;

const stepOf = ({ pathname, hash }) => {
  const id = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const i = projects.findIndex((p) => p.id === id);
  return i >= 0 ? i + 1 : hash === "#projects" || pathname === "/projects" ? 1 : 0;
};

function useViewport() {
  const [a, setA] = useState(() => [window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const on = () => setA([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return a;
}

// النص الجديد ينكشف بنفس دائرة الموجة، من موقع علي
const reveal = (x, y) => ({
  initial: { clipPath: `circle(0% at ${x} ${y})` },
  animate: { clipPath: `circle(150% at ${x} ${y})`, transition: { duration: 1.5, delay: 0.35, ease: [0.45, 0.05, 0.35, 1] } },
  exit: { opacity: 0, transition: { duration: 0.35 } },
});

const solid = "inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-lg font-medium text-white hover:bg-wire transition-colors";

function HomeText({ go, narrow }) {
  const P = <p className="text-lg leading-relaxed text-pretty">Software Engineer in Riyadh. I build production web applications with Next.js, React and TypeScript.</p>;
  const B = (
    <button onClick={() => go(1)} className={`${solid} pointer-events-auto`}>
      See my projects <TbArrowRight aria-hidden />
    </button>
  );
  if (narrow)
    return (
      <div className="absolute inset-x-0 top-0 px-6 pt-[7svh]">
        <h1 className="font-display text-[clamp(3rem,16.5vw,7rem)] leading-[0.9]">
          Ali Bin
          <br />
          Shamlan
        </h1>
        <div className="mt-4 max-w-md">{P}</div>
        <div className="mt-5">{B}</div>
      </div>
    );
  return (
    <div className="absolute inset-x-0 top-[22%] px-[4vw] grid grid-cols-2 gap-x-[30vw]">
      <h1 className="contents font-display">
        <span className="font-display text-[clamp(3rem,7.3vw,9.5rem)] leading-none whitespace-nowrap text-right">Ali Bin</span>
        <span className="font-display text-[clamp(3rem,7.3vw,9.5rem)] leading-none whitespace-nowrap">Shamlan</span>
      </h1>
      <div className="mt-6 max-w-[19rem] justify-self-end">{P}</div>
      <div className="mt-7">{B}</div>
    </div>
  );
}

function ProjectText({ step, go, L, aspect }) {
  const p = projects[step - 1];
  const hw = HH * aspect;
  // تحت الشاشة ثلاثية الأبعاد مباشرة
  const left = ((hw + L.screen.x - L.screen.w / 2) / (2 * hw)) * 100;
  const top = ((HH - L.screen.y + L.screen.h / 2) / (2 * HH)) * 100;
  const width = (L.screen.w / (2 * hw)) * 100;
  return (
    <div className="absolute" style={{ left: `${left}%`, top: `calc(${top}% + 1.25rem)`, width: `${width}%` }}>
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <h2 className="font-display text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1] text-balance">{p.title}</h2>
          <p className="mt-1.5 text-base md:text-lg font-medium">{p.category}</p>
        </div>
        <p className="hidden md:block pt-2 tabular-nums whitespace-nowrap">
          {step} of {LAST}
        </p>
      </div>
      <p className="mt-2 md:mt-3 max-w-[60ch] text-base md:text-lg leading-snug md:leading-relaxed line-clamp-2">{p.description}</p>
      <div className="mt-3 md:mt-5 flex items-center gap-2 pointer-events-auto">
        {p.demo && (
          <a href={p.demo} target="_blank" rel="noopener noreferrer" className={`${solid} !px-5 !py-2.5 !text-base md:!text-lg`}>
            Open live site <TbExternalLink aria-hidden />
          </a>
        )}
        {[-1, 1].map((d) => (
          <button key={d} onClick={() => go(step + d)} disabled={step + d > LAST} aria-label={d < 0 ? (step === 1 ? "Back to start" : "Previous project") : "Next project"} className="grid place-items-center w-11 h-11 rounded-full border border-ink/30 bg-white/70 text-xl hover:bg-ink hover:text-white transition-colors disabled:opacity-30">
            {d < 0 ? <TbArrowLeft aria-hidden /> : <TbArrowRight aria-hidden />}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Sim() {
  const location = useLocation();
  const [first] = useState(() => stepOf(location));
  const [step, setStep] = useState(first);
  const [ready, setReady] = useState(false);
  const [vw, vh] = useViewport();
  const aspect = vw / vh;
  const L = layout(vw, vh);
  const at = useRef(first);
  const failed = useRef(false);

  const show = useCallback((n) => {
    at.current = n;
    setStep(n);
    window.history.replaceState(null, "", n ? `/projects/${projects[n - 1].id}` : "/");
  }, []);
  const go = useCallback((n) => {
    if (failed.current) n >= 0 && n <= LAST && show(n);
    else travel(n, show);
  }, [show]);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => {
    failed.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    let quiet = 0;
    const onWheel = (e) => {
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const t = performance.now();
      // بقايا دفعة العجلة أثناء الحركة لا تُحسب ضغطة جديدة
      if (sim.busy) quiet = t + 180;
      if (t < quiet) {
        quiet = Math.max(quiet, t + 120);
        return;
      }
      if (Math.abs(d) > 12) go(at.current + (d > 0 ? 1 : -1));
    };
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) go(at.current + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) go(at.current - 1);
      else if (e.key === "Home" || e.key === "Escape") go(0);
    };
    let s = null;
    const onStart = (e) => (s = [e.touches[0].clientX, e.touches[0].clientY]);
    const onEnd = (e) => {
      if (!s) return;
      const dx = e.changedTouches[0].clientX - s[0];
      const dy = e.changedTouches[0].clientY - s[1];
      s = null;
      const m = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(m) > 45) go(at.current + (m < 0 ? 1 : -1));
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

  const hw = HH * aspect;
  const pose = step ? L.work : L.home;
  const cx = `${((hw + pose.x) / (2 * hw)) * 100}%`;
  const cy = `${((HH - pose.y - 1.4 * pose.s) / (2 * HH)) * 100}%`;

  return (
    <main className="fixed inset-0 overflow-hidden transition-[background-color] duration-[1400ms]" style={{ backgroundColor: step ? screens[projects[step - 1].id].bg : "#f3f4f6" }}>
      <div className="absolute inset-0" aria-hidden>
        <Boundary onFail={onFail}>
          <Suspense fallback={null}>
            <World step={first} onReady={onReady} />
          </Suspense>
        </Boundary>
      </div>

      {!ready && (
        <p role="status" className="absolute inset-0 grid place-items-center text-lg">
          Loading
        </p>
      )}

      {ready && (
        <AnimatePresence>
          <motion.div key={step} className="absolute inset-0 pointer-events-none" {...reveal(cx, cy)}>
            {step ? <ProjectText step={step} go={go} L={L} aspect={aspect} /> : <HomeText go={go} narrow={L.narrow} />}
          </motion.div>
        </AnimatePresence>
      )}

      {ready && (
        <footer className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-6 md:px-[4.5vw] pb-4 md:pb-6 text-base pointer-events-none">
          <p className={L.narrow ? "hidden" : step ? "invisible" : ""}>Scroll, swipe or press an arrow key</p>
          <p className="flex gap-5 pointer-events-auto font-medium whitespace-nowrap">
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 decoration-ink/30 hover:decoration-ink">
              Résumé
            </a>
            <a href={`mailto:${EMAIL}`} className="underline underline-offset-4 decoration-ink/30 hover:decoration-ink">
              Email me
            </a>
          </p>
        </footer>
      )}
    </main>
  );
}
