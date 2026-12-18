import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { SlideShell, SlideTitle, Sticker, rise, pop, Shapes } from "../ui";

function Counter({ to, suffix = "" }) {
  const v = useMotionValue(0);
  const text = useTransform(v, (x) => Math.round(x) + suffix);
  useEffect(() => {
    const c = animate(v, to, { duration: 1.6, delay: 0.9, ease: "easeOut" });
    return () => c.stop();
  }, [v, to]);
  return <motion.span>{text}</motion.span>;
}

const stats = [
  { node: <Counter to={3} suffix="+" />, label: "Years of experience", color: "#ffd23f" },
  { node: <Counter to={10} />, label: "Projects shipped", color: "#ff7a2f" },
  { node: "Next.js", label: "Main stack", color: "#5cc24a" },
];

export default function About() {
  return (
    <>
      <Shapes colors={["#ffd23f", "#ffffff", "#ff7a2f", "#5cc24a", "#ffffff"]} />
      <SlideShell>
        <div className="max-w-7xl mx-auto w-full">
          <SlideTitle no="02" label="About me" title="Who am I?" light />
          <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-5 md:gap-8 items-stretch">
            <motion.div variants={pop} className="hidden md:block">
              <Sticker className="h-full p-5 flex flex-col items-center justify-center text-center" color="#fff8e6">
                <motion.img
                  src="/profile.jpg"
                  alt="Ali Bin Shamlan"
                  animate={{ rotate: [-2, 2, -2] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="w-44 h-44 lg:w-56 lg:h-56 rounded-[2rem] object-cover object-top border-[3px] border-ink shadow-[0_6px_0_#1f3a5f]"
                />
                <span className="mt-4 inline-block px-3 py-0.5 rounded-full bg-sun border-2 border-ink font-display font-semibold text-sm">PLAYER 1</span>
                <h3 className="font-display font-bold text-2xl lg:text-3xl mt-1">Ali Bin Shamlan</h3>
                <p className="font-bold text-coral">Software Engineer (Next.js)</p>
              </Sticker>
            </motion.div>

            <div className="flex flex-col gap-4 md:gap-5">
              <motion.div variants={rise}>
                <Sticker className="p-5 md:p-7" color="#fff8e6">
                  <p className="text-[15px] md:text-lg font-semibold leading-relaxed text-ink/90">
                    Software Engineer with 3+ years of experience building production-level web applications with Next.js, React, and
                    TypeScript. Delivered AI platforms, admin dashboards, and consumer-facing websites for clients remotely and in a
                    full-time role at an environmental consulting firm. Skilled in fast, responsive, and scalable interfaces using
                    Tailwind CSS, REST API integration, and modern JavaScript tools, with a strong focus on performance, user
                    experience, and clean, maintainable code.
                  </p>
                </Sticker>
              </motion.div>
              <div className="grid grid-cols-3 gap-3 md:gap-5">
                {stats.map((s) => (
                  <motion.div key={s.label} variants={pop} whileHover={{ y: -6, rotate: -2 }}>
                    <Sticker className="p-3 md:p-5 text-center" color={s.color} shadow={6}>
                      <p className="font-display font-bold text-3xl md:text-5xl leading-none">{s.node}</p>
                      <p className="font-bold text-[11px] md:text-sm mt-1.5 leading-tight">{s.label}</p>
                    </Sticker>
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
