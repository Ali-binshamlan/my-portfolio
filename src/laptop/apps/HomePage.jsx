import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { useOS } from "../system";
import { useSettled } from "../Window";
import SceneBoundary from "../SceneBoundary";

const HeroScene = lazy(() => import("../../components/three/HeroScene"));

export default function HomePage() {
  const { go } = useOS();
  const settled = useSettled();
  return (
    <div className="thin-scroll h-full overflow-y-auto grid grid-rows-[minmax(11rem,1fr)_auto] md:grid-rows-1 md:grid-cols-[1fr_1.05fr] md:items-stretch">
      <div className="order-2 md:order-1 self-center px-5 pb-6 pt-4 md:p-0 md:pl-14 lg:pl-20" data-ali="hello">
        <h1 className="font-display leading-[0.95] text-[3.1rem] md:text-[5.6rem]">
          Ali Bin
          <br />
          Shamlan
        </h1>
        <p className="mt-4 max-w-[27rem] text-[1.05rem] md:text-[1.35rem] leading-relaxed">Software Engineer in Riyadh. I build production web applications with Next.js, React and TypeScript.</p>
        <div className="mt-5 md:mt-8 flex flex-wrap gap-2.5">
          <button data-ali="see-projects" onClick={() => go("projects")} className="rounded-lg bg-palm px-5 py-2.5 md:text-[1.1rem] font-medium text-white hover:bg-ink transition-colors">
            See my projects
          </button>
          <button onClick={() => go("contact")} className="rounded-lg px-5 py-2.5 md:text-[1.1rem] font-medium ring-1 ring-inset ring-ink/25 hover:bg-chrome transition-colors">
            Contact me
          </button>
        </div>
      </div>
      {/* المجسّم يظهر بعد انتهاء حركة فتح النافذة */}
      <div className="order-1 md:order-2 relative min-h-0 bg-sky md:m-3 md:rounded-lg overflow-hidden" data-ali="model">
        {settled && (
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <SceneBoundary>
              <Suspense fallback={null}>
                <HeroScene />
              </Suspense>
            </SceneBoundary>
          </motion.div>
        )}
      </div>
    </div>
  );
}
