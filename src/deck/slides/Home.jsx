import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { useDeck } from "../context";
import SceneBoundary from "../SceneBoundary";
import { Sheet, fade, Crop, Btn, LinkBtn } from "../ui";

const HeroScene = lazy(() => import("../../components/three/HeroScene"));

// تعليق يشير إلى جزء من المجسّم: نص + خط توصيل
function Callout({ text, from, to, align = "left" }) {
  return (
    <>
      <svg aria-hidden className="absolute inset-0 w-full h-full pointer-events-none text-white" viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.line
          x1={from[0]} y1={from[1]} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke"
          initial={{ x2: from[0], y2: from[1] }} animate={{ x2: to[0], y2: to[1] }} transition={{ duration: 0.8, delay: 1.6, ease: "easeOut" }}
        />
        <circle cx={to[0]} cy={to[1]} r="0.9" fill="#ff5a1f" />
      </svg>
      <motion.p
        variants={fade}
        className={`hidden md:block absolute whitespace-nowrap font-mono text-[13px] leading-snug bg-blueprint px-1.5 ${align === "right" ? "text-right" : ""}`}
        style={{ left: `${from[0]}%`, top: `${from[1]}%`, transform: `translate(${align === "right" ? "-100%" : "0"}, -50%)` }}
      >
        {text}
      </motion.p>
    </>
  );
}

export default function Home() {
  const { go, ready } = useDeck();
  return (
    <Sheet>
      <div className="grid md:grid-cols-[1fr_1.05fr] items-center gap-4 md:gap-10 max-w-[1500px] mx-auto w-full">
        <div className="order-2 md:order-1">
          <motion.p variants={fade} className="font-mono text-sm md:text-base mb-3 md:mb-4">
            Software Engineer (Next.js), Riyadh, Saudi Arabia
          </motion.p>
          <motion.h1 variants={fade} className="font-display leading-[0.82] text-[clamp(4.6rem,13.4vw,12.6rem)] -ml-1">
            Ali Bin
            <br />
            Shamlan
          </motion.h1>
          <motion.p variants={fade} className="hidden sm:block mt-5 max-w-lg text-lg md:text-xl leading-relaxed">
            I build production web applications with Next.js, React, and TypeScript: AI platforms, admin dashboards, and consumer sites.
          </motion.p>
          <motion.div variants={fade} className="flex flex-wrap gap-3 mt-5 md:mt-7">
            <Btn look="white" onClick={() => go(3)}>
              View my projects
            </Btn>
            <LinkBtn look="outline" href="/Ali-Bin-Shamlan_CV.pdf" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex">
              Open résumé
            </LinkBtn>
          </motion.div>
        </div>

        {/* لوحة العرض: المجسّم مع تعليقات وخط أبعاد */}
        <div className="order-1 md:order-2">
          <motion.div variants={fade} className="relative mx-auto w-full max-w-[640px] aspect-[1.2] md:aspect-[1.02] max-h-[34vh] md:max-h-[64vh]">
            <div className="absolute inset-0 border-2 border-white/80 bg-white/10 text-white">
              <Crop />
              {ready && (
                <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
                  <SceneBoundary>
                    <Suspense fallback={null}>
                      <HeroScene />
                    </Suspense>
                  </SceneBoundary>
                </motion.div>
              )}
            </div>
            <Callout text="Next.js, React, TypeScript" from={[3, 12]} to={[42, 52]} />
            <Callout text="REST APIs, Tailwind CSS" from={[97, 86]} to={[80, 31]} align="right" />
          </motion.div>
          <motion.div variants={fade} className="hidden md:flex items-center gap-3 max-w-[640px] mx-auto mt-4 font-mono text-sm">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden><path d="M11 1 1 6l10 5z" fill="currentColor" /></svg>
            <span className="flex-1 h-px bg-current" />
            <span>3+ years in production</span>
            <span className="flex-1 h-px bg-current" />
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden><path d="m1 1 10 5-10 5z" fill="currentColor" /></svg>
          </motion.div>
        </div>
      </div>
    </Sheet>
  );
}
