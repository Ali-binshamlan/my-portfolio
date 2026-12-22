import { useState } from "react";
import { motion } from "framer-motion";

const START = 2023;
const now = new Date();
const today = now.getFullYear() + (now.getMonth() + now.getDate() / 31) / 12;
const END = now.getFullYear() + 1;
const YEARS = Array.from({ length: END - START }, (_, i) => START + i);
const pos = (t) => ((t - START) / (END - START)) * 100;

const items = [
  {
    bar: "Al-Ehtimam Office",
    from: 2026.5,
    to: today,
    color: "#b5531f",
    dates: "Jul 2026 – Present",
    title: "Software Engineer (Next.js)",
    place: "Al-Ehtimam Office for Environmental Consulting",
    points: ["Develop and maintain web applications using Next.js and React.js.", "Integrate REST APIs and optimize application performance."],
  },
  {
    bar: "Tabayyun and Drobi",
    from: 2023,
    to: today,
    color: "#17694f",
    dates: "Jan 2023 – Present",
    title: "Software Engineer (Next.js)",
    place: "Remote, for Tabayyun and Drobi",
    points: [
      "Developed responsive web interfaces for Tabayyun, an AI-powered fraud prevention platform, using Next.js.",
      "Developed the website for Drobi, a ride-hailing and delivery app in Saudi Arabia.",
      "Integrated REST APIs and improved application performance.",
    ],
  },
  {
    bar: "Computer Engineering degree",
    short: "Degree",
    from: 2025,
    to: 2026,
    color: "#2f7f9b",
    dates: "2025",
    title: "Bachelor's Degree in Computer Engineering",
    place: "Hadramout University, Yemen",
    points: [],
  },
];

export default function Calendar() {
  const [on, setOn] = useState(0);
  const cur = items[on];
  return (
    <div className="thin-scroll flex-1 min-h-0 overflow-y-auto flex flex-col p-4 md:px-9 md:py-6">
      <div className="relative">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${YEARS.length}, 1fr)` }}>
          {YEARS.map((y) => (
            <p key={y} className="font-display text-[1.25rem] md:text-[1.9rem] pl-2 md:pl-3 pb-2 border-l border-line">
              {y}
            </p>
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 top-10 bottom-0 grid" style={{ gridTemplateColumns: `repeat(${YEARS.length}, 1fr)` }}>
          {YEARS.map((y) => (
            <span key={y} className="border-l border-line" />
          ))}
        </div>
        <ul className="relative space-y-2.5 md:space-y-3 py-2">
          {items.map((it, i) => {
            const left = pos(it.from);
            const late = left > 60; // الشريط القصير في الآخر: الاسم على يساره
            return (
              <li key={it.bar} className="relative h-10 md:h-11">
                <button data-ali={`bar-${i}`} onClick={() => setOn(i)} aria-pressed={on === i} className="absolute inset-0 w-full rounded-lg text-left">
                  <motion.span
                    className="absolute inset-y-0 rounded-lg origin-left"
                    style={{ left: `${left}%`, width: `${pos(it.to) - left}%`, background: it.color, boxShadow: on === i ? `0 0 0 2px #fff, 0 0 0 4px ${it.color}` : "none" }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.9, delay: 0.35 + i * 0.18, ease: [0.3, 0.8, 0.3, 1] }}
                  />
                  <span
                    className={`absolute inset-y-0 flex items-center whitespace-nowrap font-medium text-[0.85rem] md:text-[1.1rem] ${late ? "pr-3 md:pr-4" : "pl-3 md:pl-4 text-white"}`}
                    style={late ? { right: `${100 - left}%` } : { left: `${left}%` }}
                  >
                    {it.short ? (
                      <>
                        <span className="md:hidden">{it.short}</span>
                        <span className="hidden md:inline">{it.bar}</span>
                      </>
                    ) : (
                      it.bar
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <motion.div key={on} className="mt-6 md:my-auto md:pt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} aria-live="polite">
        <p className="font-medium" style={{ color: cur.color }}>
          {cur.dates}
        </p>
        <h2 className="font-display text-[1.6rem] md:text-[2.2rem] leading-[1.05] mt-1">{cur.title}</h2>
        <p className="mt-1.5 text-[1.05rem] md:text-[1.25rem]">{cur.place}</p>
        <ul className="mt-3 max-w-[52rem] list-disc pl-5 space-y-1 md:text-[1.1rem] leading-relaxed marker:text-clay">
          {cur.points.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
