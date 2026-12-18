import { motion } from "framer-motion";
import { FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, Sticker, rise, pop, Shapes } from "../ui";

const timeline = [
  {
    role: "Software Engineer (Next.js)",
    company: "Al-Ehtimam Office for Environmental Consulting",
    period: "Jul 2026 - Present",
    location: "Saudi Arabia · Full-time",
    color: "#fff8e6",
    points: ["Develop and maintain web applications using Next.js and React.js.", "Integrate REST APIs and optimize application performance."],
  },
  {
    role: "Software Engineer (Next.js)",
    company: "Remote · Clients: Tabayyun, Drobi",
    period: "Jan 2023 - Present",
    location: "Remote",
    color: "#ffffff",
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
      <Shapes colors={["#ffffff", "#ff7a2f", "#3d9bff", "#5cc24a", "#ffffff"]} />
      <SlideShell>
        <div className="max-w-7xl mx-auto w-full">
          <SlideTitle no="03" label="Experience" title="My Journey" />
          <div className="relative grid md:grid-cols-2 gap-5 md:gap-8">
            {/* خط زمني يتحرك */}
            <motion.span
              aria-hidden
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.5, duration: 0.9, ease: "easeOut" }}
              className="hidden md:block absolute left-0 right-0 -top-3 h-1.5 rounded bg-ink origin-left"
            />
            {timeline.map((t, i) => (
              <motion.div key={i} variants={pop} whileHover={{ y: -6 }} className="relative">
                <span className="hidden md:block absolute -top-[18px] left-6 w-5 h-5 rounded-full bg-coral border-[3px] border-ink" />
                <Sticker className="p-4 md:p-7 h-full" color={t.color}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-xl md:text-3xl leading-tight">{t.role}</h3>
                    <span className="px-3 py-0.5 rounded-full bg-sun border-2 border-ink font-display font-semibold text-xs md:text-sm">{t.period}</span>
                  </div>
                  <p className="text-coral font-extrabold text-base md:text-xl mt-1.5">{t.company}</p>
                  <p className="flex items-center gap-1.5 text-ink/60 font-semibold text-xs md:text-sm mt-0.5 mb-2 md:mb-3">
                    <FaMapMarkerAlt size={11} /> {t.location}
                  </p>
                  <ul className="space-y-1.5 text-[13px] md:text-base font-semibold text-ink/85">
                    {t.points.map((p, j) => (
                      <li key={j} className="flex gap-2">
                        <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-grass border-2 border-ink shrink-0" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </Sticker>
              </motion.div>
            ))}
          </div>
        </div>
      </SlideShell>
    </>
  );
}
