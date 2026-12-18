import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade } from "../ui";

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
    const id = setInterval(() => setOn((t) => (t + 1) % groups.length), 3000);
    return () => clearInterval(id);
  }, [auto]);

  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full">
        <SheetTitle>Skills</SheetTitle>
        {/* المجموعة النشطة واضحة والباقي هادئ، وتتنقل تلقائياً */}
        <motion.div variants={fade} className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5 md:gap-x-14 md:gap-y-10" onMouseLeave={() => setAuto(true)}>
          {groups.map((g, i) => (
            <button
              key={g.title}
              onMouseEnter={() => {
                setOn(i);
                setAuto(false);
              }}
              onClick={() => {
                setOn(i);
                setAuto(false);
              }}
              aria-pressed={i === on}
              className={`text-left transition-opacity duration-500 ${i === on ? "opacity-100" : "opacity-40"}`}
            >
              <h3 className={`text-lg md:text-2xl font-semibold pb-2 mb-2 border-b-2 transition-colors duration-500 ${i === on ? "border-accent" : "border-line"}`}>{g.title}</h3>
              <p className="text-sm md:text-lg leading-relaxed">{g.items.join(", ")}</p>
            </button>
          ))}
        </motion.div>
      </div>
    </Sheet>
  );
}
