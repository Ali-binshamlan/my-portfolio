import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FaHtml5, FaCss3Alt, FaJs, FaReact, FaBootstrap, FaGitAlt, FaGithub } from "react-icons/fa";
import { SiTypescript, SiRedux, SiNextdotjs, SiTailwindcss, SiAxios, SiApollographql } from "react-icons/si";
import { MdDesignServices, MdSpeed } from "react-icons/md";
import { VscVscode } from "react-icons/vsc";
import { Sheet, SheetTitle, fade } from "../ui";

const icons = {
  JavaScript: FaJs, TypeScript: SiTypescript, HTML5: FaHtml5, CSS3: FaCss3Alt, "Next.js": SiNextdotjs, "React.js": FaReact,
  "Tailwind CSS": SiTailwindcss, "Bootstrap 5": FaBootstrap, Redux: SiRedux, "REST APIs": SiApollographql, Axios: SiAxios,
  Git: FaGitAlt, GitHub: FaGithub, "VS Code": VscVscode, "Responsive Web Design": MdDesignServices, "Performance Optimization": MdSpeed,
};

const groups = [
  { title: "Languages", items: ["JavaScript", "TypeScript", "HTML5", "CSS3"] },
  { title: "Frameworks & Libraries", items: ["Next.js", "React.js", "Tailwind CSS", "Bootstrap 5", "Redux"] },
  { title: "APIs & Tools", items: ["REST APIs", "Axios", "Git", "GitHub", "VS Code"] },
  { title: "Other Tools", items: ["CI/CD", "Agile", "Scrum"] },
  { title: "Core Competencies", items: ["Responsive Web Design", "Performance Optimization", "REST API Integration", "Clean Code"] },
  { title: "Soft Skills", items: ["Communication", "Problem Solving", "Teamwork", "Time Management", "Flexibility"] },
];

export default function Skills() {
  const [on, setOn] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setOn((t) => (t + 1) % groups.length), 3200);
    return () => clearInterval(id);
  }, [auto]);

  return (
    <Sheet>
      <div className="max-w-[1400px] mx-auto w-full">
        <SheetTitle>Skills</SheetTitle>
        {/* جدول: عمود لكل فئة، والعمود النشط يُظلَّل ويتنقل تلقائياً */}
        <motion.div variants={fade} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 border-t-2 border-l-2 border-ink" onMouseLeave={() => setAuto(true)}>
          {groups.map((g, i) => {
            const act = i === on;
            return (
              <button
                key={g.title}
                onClick={() => {
                  setOn(i);
                  setAuto(false);
                }}
                onMouseEnter={() => {
                  setOn(i);
                  setAuto(false);
                }}
                aria-pressed={act}
                className={`text-left p-3 md:p-5 border-r-2 border-b-2 border-ink transition-colors ${act ? "bg-ink text-white" : "hover:bg-ink/5"}`}
              >
                <h3 className="font-display text-2xl md:text-3xl leading-[0.95] min-h-[2.3em]">{g.title}</h3>
                <ul className="mt-2 md:mt-3 space-y-1 md:space-y-1.5">
                  {g.items.map((s) => {
                    const I = icons[s];
                    return (
                      <li key={s} className="flex items-center gap-2 text-sm md:text-base leading-tight">
                        {I ? <I className="shrink-0" size={15} /> : <span className="w-[15px] shrink-0 text-center">·</span>}
                        {s}
                      </li>
                    );
                  })}
                </ul>
              </button>
            );
          })}
        </motion.div>
      </div>
    </Sheet>
  );
}
