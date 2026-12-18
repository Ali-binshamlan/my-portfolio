import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade } from "../ui";

const jobs = [
  {
    date: "Jul 2026 – Present",
    title: "Software Engineer (Next.js)",
    company: "Al-Ehtimam Office for Environmental Consulting",
    points: ["Develop and maintain web applications using Next.js and React.js.", "Integrate REST APIs and optimize application performance."],
  },
  {
    date: "Jan 2023 – Present",
    title: "Software Engineer (Next.js)",
    company: "Remote, for Tabayyun and Drobi",
    points: [
      "Developed responsive web interfaces for Tabayyun, an AI-powered fraud prevention platform, using Next.js.",
      "Developed the website for Drobi, a ride-hailing and delivery app in Saudi Arabia.",
      "Integrated REST APIs and improved application performance.",
    ],
  },
];

export default function Experience() {
  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full">
        <SheetTitle>Experience</SheetTitle>
        <div className="grid md:grid-cols-2 gap-8 md:gap-16">
          {jobs.map((j) => (
            <motion.article key={j.date} variants={fade}>
              <p className="text-base md:text-lg text-accent font-medium">{j.date}</p>
              <h3 className="font-display text-2xl md:text-4xl mt-1 leading-tight">{j.title}</h3>
              <p className="mt-1 text-lg md:text-xl text-ink/70">{j.company}</p>
              <ul className="mt-4 space-y-2 text-base md:text-lg leading-relaxed text-ink/80">
                {j.points.map((p, k) => (
                  <li key={p} className={k > 1 ? "hidden md:block" : ""}>
                    {p}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
