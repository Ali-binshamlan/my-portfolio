import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import { Sheet, SheetTitle, fade, WordReveal } from "../ui";
import { projects } from "../../components/MyProjectsData";

const facts = [
  [{ to: 3, suffix: "+ years" }, "of professional experience"],
  [{ to: projects.length, suffix: " projects" }, "shipped to production"],
  [{ text: "Next.js" }, "my main stack"],
];

// رقم يعدّ من الصفر عند ظهور القسم
function CountUp({ to, suffix = "", text }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (text) return;
    const c = animate(0, to, { duration: 1.6, delay: 1.2, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [to, text]);
  return <>{text ?? `${v}${suffix}`}</>;
}

export default function About() {
  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full grid md:grid-cols-[0.5fr_1.5fr] gap-8 md:gap-16 items-center">
        <motion.div
          className="hidden md:block overflow-hidden rounded-3xl"
          initial={{ clipPath: "inset(100% 0 0 0)" }}
          animate={{ clipPath: "inset(0% 0 0 0)" }}
          transition={{ duration: 1.1, delay: 0.5, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.img src="/profile.jpg" alt="Ali Bin Shamlan" className="w-full aspect-[0.85] object-cover object-[50%_18%]" initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.6, delay: 0.5, ease: "easeOut" }} />
        </motion.div>
        <div>
          <SheetTitle>About me</SheetTitle>
          <WordReveal
            className="max-w-2xl text-lg md:text-2xl leading-relaxed text-ink/85"
            delay={0.9}
            text="Software Engineer with 3+ years of experience building production-level web applications. I have delivered AI platforms, admin dashboards, and consumer websites for clients remotely and in a full-time role at an environmental consulting firm."
          />
          <motion.dl variants={fade} className="mt-8 md:mt-12 grid grid-cols-3 gap-3 md:gap-5 max-w-2xl">
            {facts.map(([a, b]) => (
              <div key={b} className="rounded-2xl md:rounded-3xl bg-white ring-1 ring-line px-4 py-4 md:px-6 md:py-5 shadow-[0_18px_40px_-30px_rgba(27,36,51,.4)]">
                <dt className="font-display text-2xl md:text-4xl text-accent tabular-nums">
                  <CountUp {...a} />
                </dt>
                <dd className="mt-1 text-sm md:text-base text-ink/60">{b}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </Sheet>
  );
}
