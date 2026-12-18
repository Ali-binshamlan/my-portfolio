import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { useDeck } from "../context";
import SceneBoundary from "../SceneBoundary";
import { Sheet, fade, Btn, LinkBtn } from "../ui";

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
          <motion.h1 variants={fade} className="font-display leading-[0.98] text-[clamp(3rem,7.6vw,6.8rem)]">
            Ali Bin
            <br />
            Shamlan
          </motion.h1>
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
          <div className="absolute inset-[4%] rounded-full bg-soft" />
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
