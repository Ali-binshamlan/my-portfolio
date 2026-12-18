import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { FaFolderOpen, FaFileAlt } from "react-icons/fa";
import { SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiRedux, SiJavascript } from "react-icons/si";
import { useDeck } from "../context";
import SceneBoundary from "../SceneBoundary";
import { SlideShell, rise, Chip, Burst, Marquee, Btn, LinkBtn } from "../ui";

const HeroScene = lazy(() => import("../../components/three/HeroScene"));
const techs = ["Next.js", "React.js", "TypeScript", "JavaScript", "Tailwind CSS", "Redux", "Framer Motion", "REST APIs", "Axios", "Git & GitHub"];
const floaters = [
  { I: SiReact, c: "#0ea5c4", x: "-6%", y: "14%", d: 5 },
  { I: SiNextdotjs, c: "#3a3a3a", x: "88%", y: "8%", d: 6 },
  { I: SiTypescript, c: "#2f74c0", x: "92%", y: "56%", d: 7 },
  { I: SiTailwindcss, c: "#14b8a6", x: "-8%", y: "62%", d: 6 },
  { I: SiRedux, c: "#764abc", x: "84%", y: "86%", d: 5 },
  { I: SiJavascript, c: "#d4a90a", x: "-2%", y: "88%", d: 8 },
];

export default function Home() {
  const { go, ready } = useDeck();
  return (
    <>
      <SlideShell className="!pb-[92px] md:!pb-[130px]">
        <div className="grid md:grid-cols-[1.2fr_0.8fr] items-center gap-4 md:gap-8 max-w-7xl mx-auto w-full">
          <div className="order-2 md:order-1">
            <motion.div variants={rise} className="flex flex-wrap items-center gap-2 mb-2 md:mb-3">
              <Chip>
                <span className="w-2.5 h-2.5 rounded-full bg-coral animate-pulse" /> Available for work
              </Chip>
              <Chip>📍 Riyadh, Saudi Arabia</Chip>
            </motion.div>

            <motion.p variants={rise} className="italic font-semibold text-xl md:text-3xl text-deep">
              Software Engineer (Next.js)
            </motion.p>
            <motion.h1 variants={rise} className="font-display leading-[0.9] text-[clamp(3.4rem,10vw,9.2rem)] -ml-1">
              <span className="text-lilac">Ali</span> Bin
              <br />
              Shamlan
            </motion.h1>

            <motion.p variants={rise} className="hidden sm:block mt-4 max-w-xl text-lg md:text-xl leading-relaxed text-ink/80">
              Building production-level web applications with <em className="not-italic font-bold text-deep">Next.js</em>, <em className="not-italic font-bold text-deep">React</em>, and{" "}
              <em className="not-italic font-bold text-deep">TypeScript</em>.
            </motion.p>

            <motion.div variants={rise} className="flex flex-wrap gap-3 mt-4 md:mt-6">
              <Btn onClick={() => go(3)}>
                <FaFolderOpen size={15} /> View My Projects
              </Btn>
              <LinkBtn look="light" href="/Ali-Bin-Shamlan_CV.pdf" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex">
                <FaFileAlt size={14} /> View Resume
              </LinkBtn>
            </motion.div>
          </div>

          {/* المجسّم داخل كبسولة طويلة مثل موقع anas */}
          <motion.div variants={rise} className="order-1 md:order-2 relative mx-auto w-[min(46vw,25vh)] md:w-[min(30vw,46vh)] aspect-[0.62]">
            <div className="absolute inset-0 rounded-full bg-lilac overflow-hidden ring-1 ring-ink/10">
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep/25 to-transparent" />
              {ready && (
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
                >
                  <SceneBoundary>
                    <Suspense fallback={null}>
                      <HeroScene />
                    </Suspense>
                  </SceneBoundary>
                </motion.div>
              )}
            </div>
            {floaters.map(({ I, c, x, y, d }, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute hidden md:grid place-items-center w-12 h-12 rounded-2xl bg-white ring-1 ring-ink/10 shadow-lg"
                style={{ left: x, top: y, color: c }}
                animate={{ y: [0, -12, 0], rotate: [-4, 4, -4] }}
                transition={{ duration: d, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              >
                <I size={24} />
              </motion.span>
            ))}
            <div className="hidden sm:block absolute -left-3 md:-left-12 bottom-[14%] z-10 -rotate-12">
              <Burst size={104} className="text-lg leading-[1.05]">
                <span>
                  +10
                  <br />
                  <span className="text-sm">projects</span>
                </span>
              </Burst>
            </div>
          </motion.div>
        </div>
      </SlideShell>

      <div className="hidden md:block absolute inset-x-0 bottom-[84px] z-10 -rotate-[1.2deg] bg-deep py-2.5 text-white">
        <Marquee items={techs} itemClass="font-display text-2xl px-6 after:content-['✦'] after:text-lilac after:ml-12" />
      </div>
    </>
  );
}
