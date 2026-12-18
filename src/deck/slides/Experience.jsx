import { motion } from "framer-motion";
import { FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, GiantWord, rise, pop } from "../ui";

const jobs = [
  {
    title: "Software Engineer (Next.js)",
    company: "Al-Ehtimam Office for Environmental Consulting",
    date: "Jul 2026 – Present",
    meta: "Saudi Arabia · Full-time",
    points: ["Develop and maintain web applications using Next.js and React.js.", "Integrate REST APIs and optimize application performance."],
  },
  {
    title: "Software Engineer (Next.js)",
    company: "Remote · Clients: Tabayyun, Drobi",
    date: "Jan 2023 – Present",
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
    <>
      <GiantWord className="bottom-[4%]" color="rgba(165,153,255,.25)">Experience · Journey</GiantWord>
      <SlideShell>
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="03" label="Experience">
            My <em className="text-lilac">journey</em> so far
          </SlideTitle>

          <div className="relative grid md:grid-cols-2 gap-4 md:gap-6">
            {/* خط زمني ينمو */}
            <motion.span
              aria-hidden
              className="hidden md:block absolute -top-4 left-0 right-0 h-[3px] bg-ink origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.1, delay: 0.7, ease: "easeOut" }}
            />
            {jobs.map((j, i) => (
              <motion.article key={i} variants={pop} className="relative rounded-[1.75rem] md:rounded-[2.5rem] bg-white p-4 md:p-8 ring-1 ring-ink/10">
                <span className="hidden md:block absolute -top-[22px] left-8 w-4 h-4 rounded-full bg-coral ring-4 ring-mist" />
                <span className="inline-block rounded-full bg-lilac px-3.5 py-0.5 md:py-1 text-xs md:text-base font-bold mb-2 md:mb-3">{j.date}</span>
                <h3 className="font-display text-xl md:text-3xl leading-tight">{j.title}</h3>
                <p className="italic font-semibold text-base md:text-xl text-coral mt-0.5 md:mt-1">{j.company}</p>
                <p className="hidden md:flex items-center gap-1.5 text-base text-ink/60 mt-1 mb-3">
                  <FaMapMarkerAlt size={12} /> {j.meta}
                </p>
                <ul className="mt-2 md:mt-0 space-y-1 md:space-y-1.5 text-[15px] md:text-lg leading-snug">
                  {j.points.map((p, k) => (
                    <li key={p} className={`gap-2.5 ${k > 1 ? "hidden md:flex" : "flex"}`}>
                      <span className="mt-2 w-2 h-2 rounded-full bg-lilac shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </SlideShell>
    </>
  );
}
