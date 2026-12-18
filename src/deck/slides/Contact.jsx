import { useState } from "react";
import { motion } from "framer-motion";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaFileAlt, FaGithub, FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, Sticker, rise, pop, Shapes } from "../ui";

const links = [
  { label: "Email", href: "mailto:alishamlan47@gmail.com", icon: FaEnvelope, bg: "#3d9bff", edge: "#1a4f96" },
  { label: "WhatsApp", href: "https://wa.me/966531015711", icon: FaWhatsapp, bg: "#2fb24a", edge: "#1d7430" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/", icon: FaLinkedin, bg: "#1f66c4", edge: "#153d72" },
  { label: "GitHub", href: "https://github.com/Ali-binshamlan", icon: FaGithub, bg: "#1f3a5f", edge: "#0f2038" },
  { label: "Resume", href: "/Ali-Bin-Shamlan_CV.pdf", icon: FaFileAlt, bg: "#ff7a2f", edge: "#a8420a" },
];

const field = "w-full rounded-xl border-[3px] border-ink bg-white px-4 py-2.5 font-semibold text-ink placeholder:text-ink/45 focus:outline-none focus:ring-4 focus:ring-sun";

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
    <form onSubmit={submit} className="space-y-3">
      <h3 className="font-display font-bold text-2xl md:text-3xl">Send Me a Message</h3>
      <input name="name" value={data.name} onChange={change} required placeholder="Your Name" aria-label="Your Name" className={field} />
      <input type="email" name="email" value={data.email} onChange={change} required placeholder="Your Email" aria-label="Your Email" className={field} />
      <textarea name="message" value={data.message} onChange={change} required rows={3} placeholder="Your Message" aria-label="Your Message" className={`${field} resize-none`} />
      <motion.button
        type="submit"
        whileHover={{ y: -2 }}
        whileTap={{ y: 5, boxShadow: "0 1px 0 #a8420a" }}
        style={{ boxShadow: "0 6px 0 #a8420a" }}
        className="w-full bg-coral text-white py-3 rounded-xl font-display font-semibold text-lg"
      >
        {sent ? "Opening your email app…" : "Send Message"}
      </motion.button>
      {sent && (
        <p className="text-center text-sm font-semibold text-ink/70" role="status">
          If nothing opened, email me at <a className="underline" href="mailto:alishamlan47@gmail.com">alishamlan47@gmail.com</a>
        </p>
      )}
    </form>
  );
}

export default function Contact() {
  return (
    <>
      <Shapes colors={["#ffd23f", "#ff7a2f", "#3d9bff", "#5cc24a", "#ff7a2f"]} />
      <SlideShell>
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="07" label="Contact" title="Get In Touch" />
          <p className="-mt-2 md:-mt-3 mb-4 md:mb-5 flex items-center gap-2 font-display font-semibold text-base md:text-lg text-ink/75">
            <FaMapMarkerAlt /> Riyadh, Saudi Arabia
          </p>
          <div className="grid md:grid-cols-2 gap-5 md:gap-8 items-start">
            <motion.div variants={pop} className="order-2 md:order-1">
              <Sticker className="p-4 md:p-6" color="#fff8e6" shadow={8}>
                <Form />
              </Sticker>
            </motion.div>
            <div className="order-1 md:order-2">
              <motion.div variants={rise} className="relative mb-4 md:mb-6">
                <Sticker className="px-4 py-3 md:px-5 md:py-4 inline-flex items-center gap-3" color="#ffd23f" shadow={6}>
                  <img src="/avatar-nav.jpg" alt="" className="w-11 h-11 md:w-14 md:h-14 rounded-full object-cover border-[3px] border-ink" />
                  <p className="font-display font-semibold text-base md:text-xl leading-tight">Hi! I&apos;m Ali 👋 Let&apos;s build something great together.</p>
                </Sticker>
              </motion.div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {links.map(({ label, href, icon: Icon, bg, edge }, i) => (
                  <motion.a
                    key={label}
                    variants={pop}
                    href={href}
                    target={href.startsWith("http") || href.endsWith(".pdf") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    whileHover={{ y: -4 }}
                    whileTap={{ y: 5, boxShadow: `0 1px 0 ${edge}` }}
                    style={{ background: bg, boxShadow: `0 6px 0 ${edge}` }}
                    className={`flex items-center gap-3 text-white px-4 py-3 md:py-4 rounded-2xl font-display font-semibold text-base md:text-lg border-[3px] border-ink ${i === 4 ? "col-span-2 justify-center" : ""}`}
                  >
                    <Icon className="text-xl" /> {label}
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SlideShell>
    </>
  );
}
