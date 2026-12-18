import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade, Marquee, Stamp } from "../ui";

// ثلاثة أشرطة تتحرك باتجاهين، كل شريط يجمع مجموعتين من الـ CV
const rows = [
  { label: "Languages · Frameworks & Libraries", items: ["JavaScript", "TypeScript", "HTML5", "CSS3", "Next.js", "React.js", "Tailwind CSS", "Bootstrap 5", "Redux"], dur: 38, rev: false },
  { label: "APIs & Tools · Other Tools", items: ["REST APIs", "Axios", "Git", "GitHub", "VS Code", "CI/CD", "Agile", "Scrum"], dur: 34, rev: true },
  { label: "Core Competencies · Soft Skills", items: ["Responsive Web Design", "Performance Optimization", "REST API Integration", "Clean Code", "Communication", "Problem Solving", "Teamwork", "Time Management", "Flexibility"], dur: 46, rev: false },
];

export default function Skills() {
  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full flex items-start justify-between gap-6">
        <SheetTitle>Skills</SheetTitle>
        <motion.div className="hidden sm:block -mt-1" initial={{ opacity: 0, rotate: -60 }} animate={{ opacity: 1, rotate: 0 }} transition={{ duration: 1, delay: 0.9, ease: "easeOut" }}>
          <Stamp text="Technologies I use • Technologies I use" size={124}>
            <span className="font-display text-2xl">{"{ }"}</span>
          </Stamp>
        </motion.div>
      </div>

      {/* الأشرطة بعرض الشاشة كاملة */}
      <motion.div variants={fade} className="-mx-6 md:-mx-16 lg:-mx-28 space-y-4 md:space-y-6">
        {rows.map((r, i) => (
          <div key={r.label}>
            <p className="max-w-[1200px] mx-auto px-6 md:px-16 lg:px-0 mb-1 text-xs md:text-sm uppercase tracking-[0.14em] text-ink/50">{r.label}</p>
            <Marquee
              items={r.items}
              reverse={r.rev}
              dur={r.dur}
              itemClass={`font-display text-[2.2rem] md:text-[4.2rem] leading-[1.15] pr-8 md:pr-14 after:content-['•'] after:ml-8 md:after:ml-14 after:text-accent ${i === 1 ? "text-accent" : "text-ink"}`}
            />
          </div>
        ))}
      </motion.div>
      <span className="sr-only">Languages: JavaScript, TypeScript, HTML5, CSS3. Frameworks: Next.js, React.js, Tailwind CSS, Bootstrap 5, Redux. Tools: REST APIs, Axios, Git, GitHub, VS Code, CI/CD, Agile, Scrum.</span>
    </Sheet>
  );
}
