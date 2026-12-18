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
        <motion.p variants={fade} className="text-base md:text-lg text-accent font-medium">
          2025
        </motion.p>
        <WordReveal as="h3" className="font-display text-3xl md:text-5xl mt-1 leading-tight max-w-3xl" delay={0.9} text="Bachelor's Degree in Computer Engineering" />
        <WordReveal className="mt-3 text-xl md:text-2xl text-ink/70" delay={1.5} text="Hadramout University, Yemen" />
      </div>
    </Sheet>
  );
}
