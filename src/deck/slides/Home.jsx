import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { useDeck } from "../context";
import SceneBoundary from "../SceneBoundary";
import { Sheet, fade, Btn, LinkBtn, SplitText, Stamp, Burst } from "../ui";
import { projects } from "../../components/MyProjectsData";

const HeroScene = lazy(() => import("../../components/three/HeroScene"));

export default function Home() {
  const { go, ready } = useDeck();
  return (
    <Sheet>
      <div className="grid md:grid-cols-[1.05fr_1fr] items-center gap-6 md:gap-12 max-w-[1300px] mx-auto w-full">
        <div className="order-2 md:order-1">
          <motion.p variants={fade} className="text-base md:text-xl text-accent font-medium mb-3">
            Software Engineer (Next.js) in Riyadh
          </motion.p>
          <h1 className="font-display leading-[1.06] text-[clamp(3rem,7.6vw,6.8rem)]" aria-label="Ali Bin Shamlan">
            <SplitText text="Ali Bin" delay={0.55} className="block" />
            <SplitText text="Shamlan" delay={0.85} className="block" />
          </h1>
          <motion.p variants={fade} className="hidden sm:block mt-5 max-w-lg text-lg md:text-xl leading-relaxed text-ink/70">
            I build fast, production-ready web applications with Next.js, React, and TypeScript.
          </motion.p>
          <motion.div variants={fade} className="flex flex-wrap gap-3 mt-6 md:mt-8">
            <Btn onClick={() => go(3)}>See my projects</Btn>
            <LinkBtn look="ghost" href="/Ali-Bin-Shamlan_CV.pdf" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex">
              Résumé
            </LinkBtn>
          </motion.div>
        </div>

        <motion.div variants={fade} className="order-1 md:order-2 relative mx-auto w-full max-w-[620px] aspect-[1.25] md:aspect-[1.05] max-h-[34vh] md:max-h-[62vh]">
          <motion.div className="absolute inset-[4%] rounded-full bg-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.5 }} />
          {/* ختم يدور وشارة مسنّنة حول المجسّم */}
          <motion.div className="hidden sm:block absolute -left-2 md:-left-14 top-[2%] z-10" initial={{ opacity: 0, rotate: -40 }} animate={{ opacity: 1, rotate: 0 }} transition={{ duration: 0.9, delay: 1.3, ease: "easeOut" }}>
            <Stamp text="Software Engineer • Next.js • React • TypeScript" size={132}>
              <span className="font-display text-2xl">{"</>"}</span>
            </Stamp>
          </motion.div>
          <motion.div className="absolute right-0 md:-right-2 bottom-[4%] z-10" initial={{ opacity: 0, scale: 0.4, rotate: 20 }} animate={{ opacity: 1, scale: 1, rotate: -10 }} transition={{ type: "spring", stiffness: 160, damping: 12, delay: 1.5 }}>
            <Burst size={104} className="text-lg leading-tight">
              +{projects.length}
              <br />
              <span className="text-sm font-sans font-medium">projects</span>
            </Burst>
          </motion.div>
          {ready && (
            <motion.div className="absolute inset-0" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}>
              <SceneBoundary>
                <Suspense fallback={null}>
                  <HeroScene />
                </Suspense>
              </SceneBoundary>
            </motion.div>
          )}
        </motion.div>
      </div>
    </Sheet>
  );
}
