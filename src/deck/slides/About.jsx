import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { projects } from "../../components/MyProjectsData";
import { SlideShell, SlideTitle, GiantWord, rise, pop } from "../ui";

function Count({ to, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / 1400, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

export default function About() {
  return (
    <>
      <GiantWord className="bottom-[2%]" color="rgba(255,255,255,.32)">About · Ali · About · Ali</GiantWord>
      <SlideShell>
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="02" label="About me">
            Someone who enjoys <em className="text-white">building</em> fast, beautiful things.
          </SlideTitle>

          <div className="grid md:grid-cols-[0.62fr_1.38fr] gap-4 md:gap-6 items-stretch">
            <motion.div variants={pop} className="hidden md:block relative rounded-[2.5rem] overflow-hidden bg-white ring-1 ring-ink/10">
              <img src="/profile.jpg" alt="Ali Bin Shamlan" className="absolute inset-0 w-full h-full object-cover object-[50%_18%]" />
              <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-4 py-1.5 italic font-semibold text-sm">Software Engineer · Riyadh</span>
            </motion.div>

            <div className="flex flex-col gap-4 md:gap-5">
              <motion.p variants={rise} className="rounded-[2rem] bg-white p-5 md:p-8 text-base md:text-xl leading-relaxed ring-1 ring-ink/10">
                Software Engineer with <b>3+ years</b> of experience building production-level web applications with Next.js, React, and TypeScript. Delivered AI platforms, admin dashboards, and consumer-facing websites for clients remotely and in a full-time role at an environmental consulting firm.
                <span className="hidden md:inline"> Skilled in fast, responsive, and scalable interfaces using Tailwind CSS, REST API integration, and modern JavaScript tools, with a strong focus on performance, user experience, and clean, maintainable code.</span>
              </motion.p>
              <div className="grid grid-cols-3 gap-3 md:gap-5">
                {[
                  { v: <Count to={3} suffix="+" />, l: "Years of experience", c: "#fff" },
                  { v: <Count to={projects.length} />, l: "Projects shipped", c: "#f46844", t: "#fff" },
                  { v: "Next.js", l: "Main stack", c: "#3a3a3a", t: "#fff" },
                ].map((s, i) => (
                  <motion.div key={i} variants={pop} className="rounded-full md:rounded-[2rem] px-3 py-5 md:py-7 text-center ring-1 ring-ink/10" style={{ background: s.c, color: s.t || "#3a3a3a" }}>
                    <p className="font-display leading-none text-[clamp(1.8rem,4.2vw,3.8rem)]">{s.v}</p>
                    <p className="italic font-semibold text-xs md:text-base mt-1.5 opacity-85">{s.l}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SlideShell>
    </>
  );
}
