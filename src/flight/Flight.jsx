import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { TbArrowDown, TbArrowUp } from "react-icons/tb";
import { fly, goTo, LAST, nudge, pathOf, reduced, stopOf, stops } from "./journey";
import { copyFor, CV_URL } from "./copy";
import Boundary from "./Boundary";

const World = lazy(() => import("./World"));
const EASE = [0.2, 0.8, 0.2, 1];

// صورة علي تمتلئ من الأسفل مع نسبة التحميل
function Loader({ progress }) {
  const n = Math.round(progress);
  return (
    <motion.div className="absolute inset-0 z-20 grid place-items-center bg-[#23787a]" exit={{ opacity: 0, transition: { duration: 0.7, ease: "easeInOut" } }}>
      <div className="flex flex-col items-center">
        <div className="relative h-[52svh] max-h-[560px] aspect-[501/605]">
          <img src="/flight/ali.webp" alt="" className="absolute inset-0 h-full w-full object-contain opacity-60 brightness-0" />
          <img src="/flight/ali.webp" alt="" className="absolute inset-0 h-full w-full object-contain transition-[clip-path] duration-500 ease-out" style={{ clipPath: `inset(${100 - n}% 0 0 0)` }} />
        </div>
        <p role="status" className="mt-6 text-2xl text-white tabular-nums">
          {n}%<span className="sr-only"> loaded</span>
        </p>
      </div>
    </motion.div>
  );
}

function Copy({ i, go, cross }) {
  const { tag, big, tight, lines, body, actions } = copyFor(i, go);
  const H = tag ?? "h2";
  const wait = reduced ? 0.25 : cross ? 1.15 : 0.55;
  const small = (k) => ({
    initial: { opacity: 0, y: reduced ? 0 : 18 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.8, delay: wait + 0.22 + k * 0.1, ease: EASE } },
  });
  return (
    <motion.section exit={{ opacity: 0, y: reduced ? 0 : -26, transition: { duration: 0.3, ease: "easeIn" } }} className={`absolute inset-x-0 bottom-0 flex flex-col px-5 pb-[5.25rem] text-white/75 wide:inset-y-0 wide:right-auto ${tight ? "wide:w-[37vw]" : "wide:w-[46vw]"} wide:justify-between wide:px-[3vw] wide:pb-[3vw] wide:pt-[min(8.5vw,16svh)] short:!pt-5 short:!pb-3`}>
      <H className={`font-normal leading-[1.03] tracking-[-0.035em] text-balance short:!text-[1.65rem] ${big ? "text-[clamp(2.1rem,min(4.7vw,9.4svh),5.6rem)]" : "text-[clamp(1.9rem,min(3.9vw,8svh),4.6rem)]"}`}>
        {lines.map((l, k) => (
          <span key={k} className="block overflow-hidden pb-[0.24em] -mb-[0.24em]">
            <motion.span className="block" initial={{ y: reduced ? 0 : "125%", opacity: reduced ? 0 : 1 }} animate={{ y: 0, opacity: 1, transition: { duration: 1, delay: wait + k * 0.09, ease: EASE } }}>
              {l}
            </motion.span>
          </span>
        ))}
      </H>
      <div className="mt-3 max-w-[34rem] wide:mt-8 wide:mb-12 short:!mt-2 short:!mb-11">
        {body && (
          <motion.p {...small(0)} className="text-base leading-snug text-white/90 text-pretty narrow:line-clamp-3 short:line-clamp-3 wide:lg:text-xl wide:lg:leading-normal">
            {body}
          </motion.p>
        )}
        {actions && (
          <motion.div {...small(1)} className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-lg wide:mt-7 short:!mt-3">
            {actions}
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}

export default function Flight() {
  const location = useLocation();
  const [start] = useState(() => stopOf(location));
  const [stop, setStop] = useState({ i: start, cross: true });
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const failed = useRef(false);
  const at = useRef(start);

  const show = useCallback((n) => {
    at.current = n;
    setStop((s) => ({ i: n, cross: stops[s.i].world !== stops[n].world }));
    window.history.replaceState(null, "", pathOf(n));
  }, []);
  const go = useCallback((n) => (failed.current ? n >= 0 && n <= LAST && show(n) : goTo(n)), [show]);
  const onReady = useCallback(() => {
    setProgress(100);
    setTimeout(() => {
      setReady(true);
      fly.hold = false;
    }, 450);
  }, []);
  const onProgress = useCallback((n) => setProgress((o) => Math.max(o, Math.min(n, 96))), []);
  const onFail = useCallback(() => {
    failed.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    fly.onGoal = show;
    return () => {
      fly.onGoal = null;
    };
  }, [show]);

  useEffect(() => {
    if (!ready) return;
    const step = (d) => go(at.current + d);
    let last = 0;
    let peak = 0;
    const onWheel = (e) => {
      let d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) d *= 32;
      const now = performance.now();
      const a = Math.abs(d);
      // بقايا دفعة اللوح اللمسي تتناقص، فلا تُحسب دفعة جديدة
      const tail = now - last < 160 && a < peak * 0.9;
      peak = now - last > 160 ? a : Math.max(a, peak * 0.97);
      last = now;
      if (tail && Math.abs(fly.goal - fly.p) > 0.02) return;
      nudge(Math.sign(d) * Math.min(a, 120) * 0.0013);
    };
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === " " && e.target.closest?.("a,button")) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(k)) step(1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(k)) step(-1);
      else if (k === "Home" || k === "Escape") go(0);
      else if (k === "End") go(LAST);
      else return;
      e.preventDefault();
    };
    let y = null;
    let x = 0;
    const onStart = (e) => {
      y = e.touches[0].clientY;
      x = e.touches[0].clientX;
    };
    const onMove = (e) => {
      if (y === null) return;
      const ny = e.touches[0].clientY;
      const nx = e.touches[0].clientX;
      const d = Math.abs(ny - y) > Math.abs(nx - x) ? y - ny : x - nx;
      y = ny;
      x = nx;
      nudge(d * 0.0028);
    };
    const onEnd = () => (y = null);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [ready, go]);

  const { i, cross } = stop;
  const arrow = "grid h-12 w-12 place-items-center border border-white/40 text-xl text-white transition-colors hover:bg-white hover:text-night disabled:pointer-events-none disabled:opacity-30";
  return (
    <main className="fixed inset-0 overflow-hidden bg-[#23787a]">
      <div className="absolute inset-0" aria-hidden>
        <Boundary onFail={onFail}>
          <Suspense fallback={null}>
            <World start={start} onReady={onReady} onProgress={onProgress} />
          </Suspense>
        </Boundary>
      </div>
      {/* تعتيم خفيف خلف النص حتى يبقى مقروءاً فوق أي مشهد */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(4_18_22/.72),rgb(4_18_22/.34)_38%,transparent_58%)] wide:bg-[linear-gradient(to_right,rgb(4_18_22/.46),rgb(4_18_22/.16)_38%,transparent_58%)]" />

      {ready && (
        <>
          <div className="pointer-events-none absolute inset-0">
            <AnimatePresence>
              <Copy key={i} i={i} go={go} cross={cross} />
            </AnimatePresence>
          </div>
          <footer className="absolute inset-x-5 bottom-4 flex items-center justify-between wide:inset-x-[3vw] wide:bottom-[2vw]">
            <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="py-2 text-lg text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white">
              Résumé
            </a>
            <div className="flex gap-2">
              <button onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous stop" className={arrow}>
                <TbArrowUp aria-hidden />
              </button>
              <button onClick={() => go(i + 1)} disabled={i === LAST} aria-label="Next stop" className={arrow}>
                <TbArrowDown aria-hidden />
              </button>
            </div>
          </footer>
        </>
      )}
      <AnimatePresence>{!ready && <Loader key="loader" progress={progress} />}</AnimatePresence>
    </main>
  );
}
