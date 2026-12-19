import { useState } from "react";
import { motion } from "framer-motion";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaGithub, FaFileAlt } from "react-icons/fa";
import { Sheet, SheetTitle, fade, Btn, Marquee } from "../ui";

const links = [
  { label: "Email", value: "alishamlan47@gmail.com", href: "mailto:alishamlan47@gmail.com", icon: FaEnvelope },
  { label: "WhatsApp", value: "+966 53 101 5711", href: "https://wa.me/966531015711", icon: FaWhatsapp },
  { label: "LinkedIn", value: "ali-bin-shamlan", href: "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/", icon: FaLinkedin },
  { label: "GitHub", value: "Ali-binshamlan", href: "https://github.com/Ali-binshamlan", icon: FaGithub },
  { label: "Résumé", value: "Download PDF", href: "/Ali-Bin-Shamlan_CV.pdf", icon: FaFileAlt },
];

const field = "w-full bg-transparent border-b border-ink/25 px-0 py-2.5 text-lg md:text-xl placeholder:text-ink/40 focus:outline-none focus:border-accent";

function Form() {
  const [data, setData] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const change = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${data.name}`);
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
    window.location.href = `mailto:alishamlan47@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  };
  return (
    <form onSubmit={submit} className="space-y-3 md:space-y-4">
      <input name="name" value={data.name} onChange={change} required placeholder="Your name" aria-label="Your name" className={field} />
      <input type="email" name="email" value={data.email} onChange={change} required placeholder="Your email" aria-label="Your email" className={field} />
      <textarea name="message" value={data.message} onChange={change} required rows={2} placeholder="What are you building?" aria-label="Your message" className={`${field} resize-none`} />
      <Btn type="submit">{sent ? "Opening your email app" : "Send message"}</Btn>
      {sent && (
        <p className="text-sm text-ink/70" role="status">
          If nothing opened, write to <a className="underline" href="mailto:alishamlan47@gmail.com">alishamlan47@gmail.com</a>.
        </p>
      )}
    </form>
  );
}

export default function Contact() {
  return (
    <Sheet>
      {/* اسمك بحروف ضخمة تتحرك في الخلفية */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[92px] md:bottom-[70px]">
        <Marquee items={["Ali Bin Shamlan", "Ali Bin Shamlan"]} dur={50} itemClass="font-display text-[clamp(6rem,15vw,13rem)] leading-none pr-16 text-accent/[0.08]" />
      </div>
      <div className="relative max-w-[1300px] mx-auto w-full">
        <SheetTitle>Let&apos;s work together</SheetTitle>
        <div className="grid md:grid-cols-[1fr_1fr] gap-5 md:gap-16 items-start">
          <motion.div variants={fade} className="order-2 md:order-1">
            <Form />
          </motion.div>
          <motion.ul variants={fade} className="order-1 md:order-2 rounded-[28px] bg-white ring-1 ring-line p-2 md:p-3 shadow-[0_24px_50px_-34px_rgba(27,36,51,.45)]">
            {links.map(({ label, value, href, icon: Icon }, i) => (
              <li key={label} className={i === 4 ? "hidden md:block" : ""}>
                <a
                  href={href}
                  target={href.startsWith("http") || href.endsWith(".pdf") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[1.6rem_5.4rem_1fr] md:grid-cols-[2rem_8rem_1fr] items-center gap-2 py-2.5 md:py-3.5 hover:bg-soft hover:text-accent rounded-2xl px-3 transition-colors"
                >
                  <Icon className="text-lg md:text-xl" />
                  <span className="text-sm md:text-base text-ink/55">{label}</span>
                  <span className="text-[15px] md:text-xl font-medium truncate">{value}</span>
                </a>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>
    </Sheet>
  );
}
