import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SceneBoundary from "./SceneBoundary";

const LoaderScene = lazy(() => import("./LoaderScene"));
const MIN_MS = 2600;
const MAX_MS = 7000;

// شاشة التحميل: المجسّم يظهر هنا أولاً، وعند اكتمال التحميل ترتفع الستارة ويظهر في الهيرو
export default function Loader({ onDone }) {
  const [real, setReal] = useState(0);
  const [shown, setShown] = useState(0);
  const start = useRef(performance.now());
  const done = useRef(false);

  const onProgress = useCallback((p) => setReal(p), []);

  useEffect(() => {
    let raf;
    const tick = () => {
      const t = performance.now() - start.current;
      const timeP = Math.min(100, (t / MIN_MS) * 100);
      const realP = t > MAX_MS ? 100 : real;
      setShown((s) => Math.max(s, Math.min(timeP, realP)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [real]);

  useEffect(() => {
    if (shown >= 99.9 && !done.current) {
      done.current = true;
      const id = setTimeout(onDone, 350);
      return () => clearTimeout(id);
    }
  }, [shown, onDone]);

  const pct = Math.round(shown);
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid-blue text-white overflow-hidden"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 0% 100%)" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      role="status"
      aria-label="Loading"
    >
      <p className="absolute top-6 left-6 md:left-12 font-display text-2xl md:text-3xl">Ali Bin Shamlan</p>
      <p className="absolute top-7 right-6 md:right-12 font-mono text-sm opacity-70">Sheet 1 of 7</p>

      <div className="absolute inset-0 grid place-items-center">
        <div className="relative h-[min(56vh,500px)] aspect-[0.78] border-2 border-white/80 bg-white/10">
          <span aria-hidden className="absolute inset-0 text-white"><span className="absolute w-4 h-4 -top-1 -left-1 border-t-2 border-l-2" /><span className="absolute w-4 h-4 -top-1 -right-1 border-t-2 border-r-2" /><span className="absolute w-4 h-4 -bottom-1 -left-1 border-b-2 border-l-2" /><span className="absolute w-4 h-4 -bottom-1 -right-1 border-b-2 border-r-2" /></span>
          <SceneBoundary>
            <Suspense fallback={null}>
              <LoaderScene onProgress={onProgress} />
            </Suspense>
          </SceneBoundary>
        </div>
      </div>

      <div className="absolute bottom-7 md:bottom-10 inset-x-6 md:inset-x-12 flex items-end justify-between gap-6">
        <div className="flex-1 max-w-sm">
          <p className="font-mono text-sm md:text-base mb-2 opacity-80">Preparing the workspace</p>
          <div className="relative h-3 border-2 border-white">
            <div className="absolute inset-y-0 left-0 bg-signal" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <p className="font-display leading-none text-[clamp(4rem,12vw,9rem)] tabular-nums">
          {pct}
          <span className="text-[0.38em] align-top">%</span>
        </p>
      </div>
    </motion.div>
  );
}
