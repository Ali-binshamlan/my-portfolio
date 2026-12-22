import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SceneBoundary from "./SceneBoundary";

const LoaderScene = lazy(() => import("./LoaderScene"));
const MIN_MS = 2600;
const MAX_MS = 7000;

// إقلاع اللابتوب: مجسّم علي على الشاشة مع نسبة التحميل الحقيقية
export default function Boot({ onDone }) {
  const [real, setReal] = useState(0);
  const [pct, setPct] = useState(0);
  const start = useRef(performance.now());
  const onProgress = useCallback((p) => setReal(p), []);

  useEffect(() => {
    const id = setInterval(() => {
      const t = performance.now() - start.current;
      const target = Math.min(100, (t / MIN_MS) * 100, t > MAX_MS ? 100 : real);
      setPct((s) => Math.max(s, target));
    }, 40);
    return () => clearInterval(id);
  }, [real]);

  const full = pct >= 99.9;
  useEffect(() => {
    if (!full) return;
    const id = setTimeout(onDone, 300);
    return () => clearTimeout(id);
  }, [full, onDone]);

  const n = Math.round(pct);
  return (
    <motion.div className="absolute inset-0 z-50 bg-sky flex flex-col items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} role="status" aria-label="Starting">
      <div className="h-[62%] w-full max-w-[34rem]">
        <SceneBoundary>
          <Suspense fallback={null}>
            <LoaderScene onProgress={onProgress} />
          </Suspense>
        </SceneBoundary>
      </div>
      <p className="font-display text-2xl md:text-3xl">Ali Bin Shamlan</p>
      <div className="mt-4 w-48 md:w-64 h-1.5 rounded-full bg-white overflow-hidden">
        <div className="h-full bg-palm" style={{ width: `${n}%` }} />
      </div>
      <p className="mt-2 text-sm tabular-nums">{n}%</p>
    </motion.div>
  );
}
