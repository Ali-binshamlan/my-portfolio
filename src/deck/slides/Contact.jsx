import { useState } from "react";
import { motion } from "framer-motion";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaGithub, FaFileAlt } from "react-icons/fa";
import { Sheet, SheetTitle, fade } from "../ui";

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
      <button type="submit" className="group inline-flex items-center gap-3 px-6 py-3 bg-accent text-white font-medium text-lg rounded-full hover:bg-ink transition-colors">
        {sent ? "Opening your email app" : "Send message"}
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden className="transition-transform group-hover:translate-x-1">
          <path d="M3 12h17M14 6l6 6-6 6" />
        </svg>
      </button>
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
      <div className="max-w-[1300px] mx-auto w-full">
        <SheetTitle>Let&apos;s work together</SheetTitle>
        <div className="grid md:grid-cols-[1fr_1fr] gap-5 md:gap-16 items-start">
          <motion.div variants={fade} className="order-2 md:order-1">
            <Form />
          </motion.div>
          <motion.ul variants={fade} className="order-1 md:order-2 border-t border-line">
            {links.map(({ label, value, href, icon: Icon }, i) => (
              <li key={label} className={`border-b border-line ${i === 4 ? "hidden md:block" : ""}`}>
                <a
                  href={href}
                  target={href.startsWith("http") || href.endsWith(".pdf") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[1.6rem_5.4rem_1fr] md:grid-cols-[2rem_8rem_1fr] items-center gap-2 py-2.5 md:py-3.5 hover:text-accent px-1 transition-colors"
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
