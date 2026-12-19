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
          {jobs.map((j, ji) => (
            <motion.article key={j.date} variants={fade} whileHover={{ y: -6 }} className="relative overflow-hidden rounded-[28px] bg-white ring-1 ring-line p-6 md:p-8 shadow-[0_24px_50px_-34px_rgba(27,36,51,.45)]">
              <motion.span
                aria-hidden
                className="absolute inset-x-0 top-0 h-1.5 bg-accent origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.1, delay: 0.9 + ji * 0.35, ease: [0.76, 0, 0.24, 1] }}
              />
              <p className="inline-flex rounded-full bg-soft px-3.5 py-1 text-sm md:text-base text-accent font-medium">{j.date}</p>
              <h3 className="font-display text-2xl md:text-4xl mt-3 leading-tight">{j.title}</h3>
              <p className="mt-1 text-lg md:text-xl text-ink/70">{j.company}</p>
              <ul className="mt-4 space-y-2.5 text-base md:text-lg leading-relaxed text-ink/80">
                {j.points.map((p, k) => (
                  <li key={p} className={`flex gap-3 ${k > 1 ? "hidden md:flex" : ""}`}>
                    <span aria-hidden className="mt-[0.7em] w-1.5 h-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{p}</span>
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
