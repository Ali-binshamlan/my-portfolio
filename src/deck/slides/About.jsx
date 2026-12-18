import { motion } from "framer-motion";
import { Sheet, SheetTitle, fade } from "../ui";
import { projects } from "../../components/MyProjectsData";

const facts = [
  ["3+ years", "of professional experience"],
  [`${projects.length} projects`, "shipped to production"],
  ["Next.js", "my main stack"],
];

export default function About() {
  return (
    <Sheet>
      <div className="max-w-[1200px] mx-auto w-full grid md:grid-cols-[0.5fr_1.5fr] gap-8 md:gap-16 items-center">
        <motion.div variants={fade} className="hidden md:block">
          <img src="/profile.jpg" alt="Ali Bin Shamlan" className="w-full aspect-[0.85] object-cover object-[50%_18%] rounded-3xl" />
        </motion.div>
        <div>
          <SheetTitle>About me</SheetTitle>
          <motion.p variants={fade} className="max-w-2xl text-lg md:text-2xl leading-relaxed text-ink/80">
            Software Engineer with 3+ years of experience building production-level web applications. I have delivered AI platforms, admin dashboards, and consumer websites for clients remotely and in a full-time role at an environmental consulting firm.
          </motion.p>
          <motion.dl variants={fade} className="mt-8 md:mt-12 grid grid-cols-3 gap-4 md:gap-10 max-w-2xl">
            {facts.map(([a, b]) => (
              <div key={a}>
                <dt className="font-display text-2xl md:text-4xl text-accent">{a}</dt>
                <dd className="mt-1 text-sm md:text-base text-ink/60">{b}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
    </Sheet>
  );
}
