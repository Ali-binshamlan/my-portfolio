import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaHtml5, FaCss3Alt, FaJs, FaReact, FaBootstrap, FaGitAlt, FaGithub } from "react-icons/fa";
import { SiTypescript, SiRedux, SiNextdotjs, SiTailwindcss, SiAxios, SiApollographql } from "react-icons/si";
import { MdDesignServices, MdSpeed } from "react-icons/md";
import { VscVscode } from "react-icons/vsc";
import { SlideShell, SlideTitle, Marquee, rise } from "../ui";

const icons = {
  JavaScript: <FaJs className="text-yellow-500" />,
  TypeScript: <SiTypescript className="text-blue-500" />,
  HTML5: <FaHtml5 className="text-orange-500" />,
  CSS3: <FaCss3Alt className="text-blue-600" />,
  "Next.js": <SiNextdotjs className="text-ink" />,
  "React.js": <FaReact className="text-cyan-500" />,
  "Tailwind CSS": <SiTailwindcss className="text-teal-500" />,
  "Bootstrap 5": <FaBootstrap className="text-indigo-500" />,
  Redux: <SiRedux className="text-purple-500" />,
  "REST APIs": <SiApollographql className="text-ink" />,
  Axios: <SiAxios className="text-sky-500" />,
  Git: <FaGitAlt className="text-orange-600" />,
  GitHub: <FaGithub className="text-ink" />,
  "VS Code": <VscVscode className="text-sky-600" />,
  "Responsive Web Design": <MdDesignServices className="text-pink-500" />,
  "Performance Optimization": <MdSpeed className="text-green-600" />,
};

const tabs = [
  { title: "Languages", items: ["JavaScript", "TypeScript", "HTML5", "CSS3"] },
  { title: "Frameworks & Libraries", items: ["Next.js", "React.js", "Tailwind CSS", "Bootstrap 5", "Redux"] },
  { title: "APIs & Tools", items: ["REST APIs", "Axios", "Git", "GitHub", "VS Code"] },
  { title: "Other Tools", items: ["CI/CD", "Agile", "Scrum"] },
  { title: "Core Competencies", items: ["Responsive Web Design", "Performance Optimization", "REST API Integration", "Clean Code"] },
  { title: "Soft Skills", items: ["Communication", "Problem Solving", "Teamwork", "Time Management", "Flexibility"] },
];

const marqueeItems = Object.keys(icons);

export default function Skills() {
  const [tab, setTab] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setTab((t) => (t + 1) % tabs.length), 4800);
    return () => clearInterval(id);
  }, [auto]);

  const cur = tabs[tab];
  return (
    <>
      <SlideShell className="!pb-[150px] md:!pb-[130px]">
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="05" label="Skills">
            My <em className="text-white">toolbox</em>
          </SlideTitle>

          <motion.div variants={rise} className="flex flex-wrap gap-2 md:gap-3 mb-4 md:mb-5">
            {tabs.map((t, i) => (
              <button
                key={t.title}
                onClick={() => {
                  setTab(i);
                  setAuto(false);
                }}
                aria-pressed={i === tab}
                className={`px-4 md:px-5 py-1.5 md:py-2 rounded-full text-sm md:text-lg font-semibold ring-1 ring-ink/20 transition-colors ${
                  i === tab ? "bg-ink text-white" : "bg-white/60 text-ink hover:bg-white"
                }`}
              >
                {t.title}
              </button>
            ))}
          </motion.div>

          <motion.div variants={rise} className="rounded-[2rem] md:rounded-[2.5rem] bg-white/55 ring-1 ring-ink/10 p-4 md:p-8 min-h-[190px] md:min-h-[240px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={cur.title}
                initial="hidden"
                animate="show"
                exit={{ opacity: 0, y: -12, transition: { duration: 0.15 } }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
                className="flex flex-wrap gap-3 md:gap-4"
              >
                {cur.items.map((s) => (
                  <motion.span
                    key={s}
                    variants={{ hidden: { opacity: 0, scale: 0.5, y: 20 }, show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 220, damping: 14 } } }}
                    whileHover={{ y: -5 }}
                    className="inline-flex items-center gap-2.5 px-5 md:px-7 py-2.5 md:py-4 rounded-full bg-white ring-1 ring-ink/10 font-display text-lg md:text-3xl"
                  >
                    {icons[s] && <span className="text-xl md:text-3xl">{icons[s]}</span>}
                    {s}
                  </motion.span>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </SlideShell>

      <div className="absolute inset-x-0 bottom-[84px] z-10 rotate-[1.2deg] bg-white py-2.5 md:py-3">
        <Marquee
          reverse
          items={marqueeItems}
          itemClass="inline-flex items-center gap-2 font-display text-xl md:text-3xl text-ink px-6 after:content-['●'] after:text-coral after:ml-10 after:text-sm"
        />
      </div>
    </>
  );
}
