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
      className="fixed inset-0 z-[100] bg-lilac text-ink overflow-hidden"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
      transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
      role="status"
      aria-label="Loading"
    >
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative h-[min(58vh,520px)] aspect-[0.62] rounded-full bg-white/35 ring-1 ring-ink/10 overflow-hidden">
          <SceneBoundary>
            <Suspense fallback={null}>
              <LoaderScene onProgress={onProgress} />
            </Suspense>
          </SceneBoundary>
        </div>
      </div>

      <p className="absolute top-6 inset-x-0 text-center font-display text-2xl md:text-3xl">
        Ali Bin <span className="italic">Shamlan</span>
      </p>

      <div className="absolute bottom-6 md:bottom-9 inset-x-6 md:inset-x-14 flex items-end justify-between gap-6">
        <div className="flex-1 max-w-sm">
          <p className="italic font-semibold text-base md:text-lg mb-2">Building Ali&apos;s world…</p>
          <div className="h-2 rounded-full bg-white/50 overflow-hidden">
            <div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <p className="font-display leading-none text-[clamp(3.5rem,11vw,8rem)] tabular-nums">
          {pct}
          <span className="text-[0.4em] align-top">%</span>
        </p>
      </div>
    </motion.div>
  );
}
