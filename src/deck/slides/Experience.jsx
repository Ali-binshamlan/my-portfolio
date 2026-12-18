import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade } from "../ui";

const jobs = [
  {
    date: "Jul 2026 to now",
    pos: "left-[3%]",
    title: "Software Engineer (Next.js)",
    company: "Al-Ehtimam Office for Environmental Consulting",
    meta: "Saudi Arabia, full-time",
    points: ["Develop and maintain web applications using Next.js and React.js.", "Integrate REST APIs and optimize application performance."],
  },
  {
    date: "Jan 2023 to now",
    pos: "left-[53%]",
    title: "Software Engineer (Next.js)",
    company: "Remote, for Tabayyun and Drobi",
    meta: "Remote",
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
      <div className="max-w-[1300px] mx-auto w-full">
        <SheetTitle>Experience</SheetTitle>

        <div className="relative pt-7 md:pt-9">
          {/* خط زمني يُرسم بعلامات */}
          <motion.span
            aria-hidden
            className="hidden md:block absolute top-3 left-0 right-0 h-[2px] bg-current origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.1, delay: 0.7, ease: "easeOut" }}
          />
          {jobs.map((j) => (
            <span key={j.date} aria-hidden className={`hidden md:block absolute top-[5px] w-4 h-4 bg-signal ${j.pos}`} />
          ))}

          <div className="grid md:grid-cols-2 gap-6 md:gap-16">
            {jobs.map((j) => (
              <motion.article key={j.date} variants={fade}>
                <p className="font-mono text-sm md:text-base text-signal font-medium mb-1">{j.date}</p>
                <h3 className="font-display text-3xl md:text-5xl leading-none">{j.title}</h3>
                <p className="mt-1.5 text-lg md:text-xl font-semibold">{j.company}</p>
                <p className="font-mono text-sm opacity-70 mt-0.5 mb-3">{j.meta}</p>
                <ul className="space-y-1.5 text-base md:text-lg leading-snug border-t border-current/30 pt-3">
                  {j.points.map((p, k) => (
                    <li key={p} className={`gap-3 ${k > 1 ? "hidden md:flex" : "flex"}`}>
                      <span className="mt-[0.6em] w-2 h-2 bg-ink shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
