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
    <motion.div className="fixed inset-0 z-[100] bg-paper text-ink overflow-hidden" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeInOut" }} role="status" aria-label="Loading">
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative h-[min(54vh,480px)] aspect-[0.9]">
          <div className="absolute inset-[6%] rounded-full bg-soft" />
          <SceneBoundary>
            <Suspense fallback={null}>
              <LoaderScene onProgress={onProgress} />
            </Suspense>
          </SceneBoundary>
        </div>
      </div>
      <div className="absolute bottom-10 md:bottom-14 inset-x-0 flex flex-col items-center gap-3">
        <div className="w-48 md:w-64 h-1 rounded-full bg-line overflow-hidden">
          <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-sm text-ink/55 tabular-nums">{pct}%</p>
      </div>
    </motion.div>
  );
}
