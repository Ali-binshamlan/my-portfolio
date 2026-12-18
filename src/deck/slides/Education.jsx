import { motion } from "framer-motion";
import { FaGraduationCap, FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, Sticker, pop, Shapes } from "../ui";

export default function Education() {
  return (
    <>
      <Shapes colors={["#ffd23f", "#ff7a2f", "#3d9bff", "#5cc24a", "#ff7a2f"]} />
      <SlideShell>
        <div className="max-w-4xl mx-auto w-full">
          <SlideTitle no="06" label="Education" title="Education" />
          <motion.div variants={pop}>
            <Sticker className="p-6 md:p-10 relative" color="#fff8e6" shadow={10}>
              <motion.span
                animate={{ y: [0, -10, 0], rotate: [-6, 6, -6] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-8 -right-3 md:-right-6 grid place-items-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-coral text-white border-[3px] border-ink shadow-[0_6px_0_#1f3a5f]"
              >
                <FaGraduationCap className="text-4xl md:text-5xl" />
              </motion.span>
              <span className="inline-block px-4 py-1 rounded-full bg-sun border-2 border-ink font-display font-bold text-base">2025</span>
              <h3 className="font-display font-bold text-3xl md:text-5xl leading-tight mt-3 max-w-[85%]">Bachelor&apos;s Degree in Computer Engineering</h3>
              <p className="text-coral font-extrabold text-xl md:text-3xl mt-3">Hadramout University</p>
              <p className="flex items-center gap-2 text-ink/60 font-bold text-base md:text-lg mt-1">
                <FaMapMarkerAlt size={14} /> Yemen
              </p>
            </Sticker>
          </motion.div>
        </div>
      </SlideShell>
    </>
  );
}
