import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade } from "../ui";

export default function Education() {
  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full">
        <SheetTitle>Education</SheetTitle>
        <motion.div variants={fade}>
          <p className="text-base md:text-lg text-accent font-medium">2025</p>
          <h3 className="font-display text-3xl md:text-5xl mt-1 leading-tight max-w-3xl">Bachelor&apos;s Degree in Computer Engineering</h3>
          <p className="mt-3 text-xl md:text-2xl text-ink/70">Hadramout University, Yemen</p>
        </motion.div>
      </div>
    </Sheet>
  );
}
