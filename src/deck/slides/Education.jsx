import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade, WordReveal, GiantWord } from "../ui";

export default function Education() {
  return (
    <Sheet>
      <GiantWord color="rgba(47,91,232,.09)" className="bottom-[88px] md:bottom-[72px]">
        2025 • 2025 • 2025
      </GiantWord>
      <div className="relative max-w-[1200px] mx-auto w-full">
        <SheetTitle>Education</SheetTitle>
        <motion.div variants={fade} className="max-w-3xl rounded-[28px] bg-white ring-1 ring-line p-6 md:p-10 shadow-[0_24px_50px_-34px_rgba(27,36,51,.45)]">
          <p className="inline-flex rounded-full bg-soft px-3.5 py-1 text-sm md:text-base text-accent font-medium">2025</p>
          <WordReveal as="h3" className="font-display text-3xl md:text-5xl mt-3 leading-tight" delay={0.9} text="Bachelor's Degree in Computer Engineering" />
          <WordReveal className="mt-3 text-xl md:text-2xl text-ink/70" delay={1.5} text="Hadramout University, Yemen" />
        </motion.div>
      </div>
    </Sheet>
  );
}
