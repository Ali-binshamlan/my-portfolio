import { motion } from "framer-motion";
import { FaGraduationCap, FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, GiantWord, pop } from "../ui";

export default function Education() {
  return (
    <>
      <GiantWord className="bottom-[3%]" color="rgba(165,153,255,.25)">Education · Education</GiantWord>
      <SlideShell>
        <div className="max-w-4xl mx-auto w-full">
          <SlideTitle no="06" label="Education">
            Where I <em className="text-lilac">learned</em>
          </SlideTitle>
          <motion.div variants={pop} className="relative rounded-[2.5rem] bg-white ring-1 ring-ink/10 p-6 md:p-10">
            <motion.span
              animate={{ y: [0, -10, 0], rotate: [-6, 6, -6] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-8 -right-2 md:-right-6 grid place-items-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-coral text-white"
            >
              <FaGraduationCap className="text-4xl md:text-5xl" />
            </motion.span>
            <span className="inline-block rounded-full bg-lilac px-4 py-1 text-base font-bold">2025</span>
            <h3 className="font-display text-3xl md:text-5xl leading-tight mt-3 max-w-[85%]">Bachelor&apos;s Degree in Computer Engineering</h3>
            <p className="italic font-semibold text-coral text-xl md:text-3xl mt-3">Hadramout University</p>
            <p className="flex items-center gap-2 text-ink/60 text-base md:text-lg mt-1">
              <FaMapMarkerAlt size={14} /> Yemen
            </p>
          </motion.div>
        </div>
      </SlideShell>
    </>
  );
}
