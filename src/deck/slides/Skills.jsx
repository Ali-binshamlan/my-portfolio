import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaHtml5, FaCss3Alt, FaJs, FaReact, FaBootstrap, FaGitAlt, FaGithub } from "react-icons/fa";
import { SiTypescript, SiRedux, SiNextdotjs, SiTailwindcss, SiAxios, SiApollographql } from "react-icons/si";
import { MdDesignServices, MdSpeed } from "react-icons/md";
import { VscVscode } from "react-icons/vsc";
import { SlideShell, SlideTitle, Sticker, Marquee, Shapes, rise } from "../ui";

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
  { title: "Languages", color: "#ffd23f", items: ["JavaScript", "TypeScript", "HTML5", "CSS3"] },
  { title: "Frameworks & Libraries", color: "#cfe7ff", items: ["Next.js", "React.js", "Tailwind CSS", "Bootstrap 5", "Redux"] },
  { title: "APIs & Tools", color: "#d9f5c8", items: ["REST APIs", "Axios", "Git", "GitHub", "VS Code"] },
  { title: "Other Tools", color: "#ffe0f0", items: ["CI/CD", "Agile", "Scrum"] },
  { title: "Core Competencies", color: "#e5dcff", items: ["Responsive Web Design", "Performance Optimization", "REST API Integration", "Clean Code"] },
  { title: "Soft Skills", color: "#ffe6c9", items: ["Communication", "Problem Solving", "Teamwork", "Time Management", "Flexibility"] },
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
      <Shapes colors={["#ffd23f", "#ffffff", "#3d9bff", "#5cc24a", "#ffffff"]} />
      <SlideShell className="!pb-[150px] md:!pb-[130px]">
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="05" label="Skills" title="My Toolbox" light />

          <motion.div variants={rise} className="flex flex-wrap gap-2 md:gap-3 mb-4 md:mb-5">
            {tabs.map((t, i) => (
              <button
                key={t.title}
                onClick={() => {
                  setTab(i);
                  setAuto(false);
                }}
                aria-pressed={i === tab}
                className={`px-3.5 md:px-5 py-1.5 md:py-2 rounded-full border-[3px] border-ink font-display font-semibold text-xs md:text-base transition ${
                  i === tab ? "bg-ink text-white -translate-y-0.5 shadow-[0_5px_0_#0f2038]" : "bg-white text-ink shadow-[0_4px_0_#1f3a5f] hover:-translate-y-0.5"
                }`}
              >
                {t.title}
              </button>
            ))}
          </motion.div>

          <motion.div variants={rise}>
            <Sticker className="p-4 md:p-8 min-h-[190px] md:min-h-[250px]" color={cur.color}>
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
                      whileHover={{ y: -5, rotate: -2 }}
                      className="inline-flex items-center gap-2.5 px-4 md:px-6 py-2.5 md:py-4 rounded-2xl bg-white border-[3px] border-ink shadow-[0_5px_0_#1f3a5f] font-display font-semibold text-base md:text-2xl"
                    >
                      {icons[s] && <span className="text-xl md:text-3xl">{icons[s]}</span>}
                      {s}
                    </motion.span>
                  ))}
                </motion.div>
              </AnimatePresence>
            </Sticker>
          </motion.div>
        </div>
      </SlideShell>

      <div className="absolute inset-x-0 bottom-[84px] z-10 rotate-[1.2deg] bg-white py-2.5 md:py-3 border-y-[3px] border-ink">
        <Marquee
          reverse
          items={marqueeItems}
          itemClass="inline-flex items-center gap-2 font-display font-semibold text-lg md:text-2xl text-ink px-6 after:content-['●'] after:text-coral after:ml-10 after:text-sm"
        />
      </div>
    </>
  );
}
