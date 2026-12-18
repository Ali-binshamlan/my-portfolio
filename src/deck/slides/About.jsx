import { motion } from "framer-motion";
import { Sheet, SheetTitle, SpecRow, Crop, fade } from "../ui";
import { projects } from "../../components/MyProjectsData";

export default function About() {
  return (
    <Sheet>
      <div className="max-w-[1300px] mx-auto w-full grid md:grid-cols-[0.62fr_1.38fr] gap-6 md:gap-14 items-center">
        <motion.figure variants={fade} className="hidden md:block relative text-ink">
          <div className="relative border-2 border-ink bg-white aspect-[0.86] overflow-hidden">
            <img src="/profile.jpg" alt="Ali Bin Shamlan" className="absolute inset-0 w-full h-full object-cover object-[50%_18%]" />
          </div>
          <Crop />
          <figcaption className="mt-3 font-mono text-sm opacity-70">Figure 1. The engineer at work, Riyadh.</figcaption>
        </motion.figure>

        <div>
          <SheetTitle>About me</SheetTitle>
          <motion.p variants={fade} className="max-w-3xl text-lg md:text-2xl leading-relaxed mb-5 md:mb-7">
            Software Engineer with 3+ years of experience building production-level web applications. I have delivered AI platforms, admin dashboards, and consumer websites for clients remotely and in a full-time role at an environmental consulting firm.
          </motion.p>
          <dl>
            <SpecRow label="Experience">3+ years</SpecRow>
            <SpecRow label="Main stack">Next.js, React, TypeScript</SpecRow>
            <SpecRow label="Shipped">{projects.length} projects</SpecRow>
            <SpecRow label="Focus">Performance, UX, clean code</SpecRow>
          </dl>
        </div>
      </div>
    </Sheet>
  );
}
