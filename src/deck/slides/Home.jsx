import { motion } from "framer-motion";
import { FaFolderOpen, FaFileAlt } from "react-icons/fa";
import { SiNextdotjs, SiReact, SiTypescript, SiTailwindcss, SiJavascript, SiRedux } from "react-icons/si";
import { SlideShell, rise, pop, Chip, Burst, Marquee, Shapes, LinkBtn, Btn } from "../ui";
import { useDeck } from "../context";

const techs = ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "Redux", "Framer Motion", "REST APIs", "Axios", "Git & GitHub", "Responsive Design", "Performance"];

const floaters = [
  { Icon: SiReact, c: "#0891b2", x: "-6%", y: "10%", d: 5 },
  { Icon: SiNextdotjs, c: "#1f3a5f", x: "92%", y: "6%", d: 6 },
  { Icon: SiTypescript, c: "#3178c6", x: "98%", y: "58%", d: 7 },
  { Icon: SiTailwindcss, c: "#06b6d4", x: "-8%", y: "66%", d: 6.5 },
  { Icon: SiJavascript, c: "#d4a800", x: "8%", y: "92%", d: 5.5 },
  { Icon: SiRedux, c: "#764abc", x: "82%", y: "90%", d: 7.5 },
];

export default function Home() {
  const { go } = useDeck();
  return (
    <>
      <Shapes />
      <SlideShell className="!pb-[92px] md:!pb-[130px]">
        <div className="grid md:grid-cols-[1.15fr_0.85fr] items-center gap-6 md:gap-10 max-w-7xl mx-auto w-full">
          <div className="order-2 md:order-1">
            <motion.div variants={rise} className="flex flex-wrap items-center gap-2 mb-3">
              <Chip color="#fff">
                <span className="w-2.5 h-2.5 rounded-full bg-grass animate-pulse" /> Available for work
              </Chip>
              <Chip color="#ffd23f">📍 Riyadh, Saudi Arabia</Chip>
            </motion.div>

            <motion.p variants={rise} className="font-display font-semibold text-xl md:text-3xl text-ink/80">
              Hi, I&apos;m
            </motion.p>
            <motion.h1 variants={rise} className="font-display font-bold leading-[0.92] text-[clamp(3rem,9.5vw,8rem)]">
              Ali Bin
              <br />
              <span className="relative inline-block">
                <span className="absolute inset-x-[-2%] bottom-[8%] h-[34%] bg-sun -z-0 -rotate-1 rounded" />
                <span className="relative">Shamlan</span>
              </span>
            </motion.h1>
            <motion.p variants={rise} className="mt-4 inline-block px-5 py-2 rounded-2xl bg-ink text-white font-display font-semibold text-lg md:text-2xl -rotate-1 shadow-[0_5px_0_#0f2038]">
              Software Engineer (Next.js)
            </motion.p>
            <motion.p variants={rise} className="hidden sm:block mt-4 max-w-xl text-base md:text-lg font-semibold text-ink/80 leading-relaxed">
              Building production-level web applications with Next.js, React, and TypeScript.
            </motion.p>

            <motion.div variants={rise} className="flex flex-wrap gap-4 mt-6">
              <Btn onClick={() => go(3)}>
                <FaFolderOpen /> View My Projects
              </Btn>
              <LinkBtn href="/Ali-Bin-Shamlan_CV.pdf" target="_blank" rel="noopener noreferrer" color="#fff" text="#1f3a5f" edge="#1f3a5f" border>
                <FaFileAlt /> View Resume
              </LinkBtn>
            </motion.div>
          </div>

          {/* الصورة داخل قوس مع أيقونات تطفو */}
          <motion.div variants={pop} className="order-1 md:order-2 relative mx-auto w-[min(60vw,34vh)] md:w-[min(34vw,50vh)] aspect-[0.82]">
            <span className="spin-slow absolute -inset-[9%] rounded-full border-[5px] border-dashed border-ink/35" />
            <span className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full rounded-b-[2.5rem] bg-coral border-[3px] border-ink" />
            <div className="absolute inset-0 overflow-hidden rounded-t-full rounded-b-[2.5rem] border-[3px] border-ink bg-sky">
              <img src="/profile.jpg" alt="Ali Bin Shamlan" className="w-full h-full object-cover object-[50%_12%]" />
            </div>
            {floaters.map(({ Icon, c, x, y, d }, i) => (
              <motion.span
                key={i}
                className="absolute hidden sm:grid place-items-center w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f]"
                style={{ left: x, top: y, color: c }}
                animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }}
                transition={{ duration: d, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              >
                <Icon size={26} />
              </motion.span>
            ))}
            <motion.div
              className="absolute -bottom-4 -left-5 md:-left-8"
              animate={{ rotate: [-10, -2, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Burst size={96} className="text-lg leading-none drop-shadow-[0_4px_0_rgba(31,58,95,.3)]">
                <span>
                  +10
                  <br />
                  <span className="text-xs font-semibold">projects</span>
                </span>
              </Burst>
            </motion.div>
          </motion.div>
        </div>
      </SlideShell>

      {/* شريط التقنيات المتحرك */}
      <div className="hidden md:block absolute inset-x-0 bottom-[84px] z-10 -rotate-[1.2deg] bg-ink py-2.5 md:py-3 border-y-[3px] border-ink">
        <Marquee
          items={techs}
          itemClass="font-display font-semibold text-lg md:text-2xl text-white px-5 after:content-['✦'] after:text-sun after:ml-10"
        />
      </div>
    </>
  );
}
