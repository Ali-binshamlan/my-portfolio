import { useState } from "react";
import { motion } from "framer-motion";
import { FaEnvelope, FaWhatsapp, FaLinkedin, FaFileAlt, FaGithub, FaMapMarkerAlt } from "react-icons/fa";
import { SlideShell, SlideTitle, GiantWord, Marquee, rise, pop } from "../ui";

const links = [
  { label: "Email", href: "mailto:alishamlan47@gmail.com", icon: FaEnvelope },
  { label: "WhatsApp", href: "https://wa.me/966531015711", icon: FaWhatsapp },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/", icon: FaLinkedin },
  { label: "GitHub", href: "https://github.com/Ali-binshamlan", icon: FaGithub },
  { label: "Resume", href: "/Ali-Bin-Shamlan_CV.pdf", icon: FaFileAlt },
];

const field = "w-full rounded-2xl bg-mist px-4 py-2.5 text-base md:text-lg text-ink placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-lilac";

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
    <form onSubmit={submit} className="space-y-2.5 md:space-y-3">
      <h3 className="hidden md:block font-display text-3xl text-ink">Send me a message</h3>
      <input name="name" value={data.name} onChange={change} required placeholder="Your Name" aria-label="Your Name" className={field} />
      <input type="email" name="email" value={data.email} onChange={change} required placeholder="Your Email" aria-label="Your Email" className={field} />
      <textarea name="message" value={data.message} onChange={change} required rows={2} placeholder="Your Message" aria-label="Your Message" className={`${field} resize-none`} />
      <motion.button type="submit" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="w-full bg-coral text-white py-3 rounded-full font-semibold text-lg hover:bg-ink transition-colors">
        {sent ? "Opening your email app…" : "Send Message"}
      </motion.button>
      {sent && (
        <p className="text-center text-sm text-ink/70" role="status">
          If nothing opened, email me at <a className="underline" href="mailto:alishamlan47@gmail.com">alishamlan47@gmail.com</a>
        </p>
      )}
    </form>
  );
}

export default function Contact() {
  return (
    <>
      <div className="absolute inset-x-0 bottom-[84px] md:bottom-[72px] z-0 opacity-30 text-lilac">
        <Marquee items={["Ali Bin Shamlan", "Ali Bin Shamlan", "Ali Bin Shamlan"]} itemClass="font-display text-[clamp(5rem,15vw,12rem)] leading-none px-10 after:content-['✦'] after:ml-16" />
      </div>
      <SlideShell className="!pb-[92px] md:!pb-[130px]">
        <div className="max-w-6xl mx-auto w-full">
          <SlideTitle no="07" label="Contact">
            <span className="md:hidden">Let&apos;s <em className="text-lilac">work together</em></span>
            <span className="hidden md:inline">Your next dev partner is <em className="text-lilac">right here</em></span>
          </SlideTitle>
          <p className="hidden md:flex -mt-2 mb-4 items-center gap-2 italic font-semibold text-base md:text-lg opacity-85">
            <FaMapMarkerAlt /> Riyadh, Saudi Arabia
          </p>
          <div className="grid md:grid-cols-2 gap-5 md:gap-8 items-start">
            <motion.div variants={pop} className="order-2 md:order-1 rounded-[2rem] md:rounded-[2.5rem] bg-white text-ink p-4 md:p-7">
              <Form />
            </motion.div>
            <div className="order-1 md:order-2">
              <motion.div variants={rise} className="hidden md:inline-flex mb-6 items-center gap-3 rounded-full bg-lilac text-ink pl-1.5 pr-5 py-1.5">
                <img src="/avatar-nav.jpg" alt="" className="w-11 h-11 md:w-14 md:h-14 rounded-full object-cover" />
                <p className="font-display text-base md:text-xl leading-tight">Hi! I&apos;m Ali 👋 Let&apos;s build something great.</p>
              </motion.div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                {links.map(({ label, href, icon: Icon }, i) => (
                  <motion.a
                    key={label}
                    variants={pop}
                    href={href}
                    target={href.startsWith("http") || href.endsWith(".pdf") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.96 }}
                    className={`flex items-center gap-3 rounded-full bg-white text-ink hover:bg-lilac transition-colors px-4 md:px-5 py-2.5 md:py-4 text-base md:text-lg font-semibold ${i === 4 ? "hidden md:flex col-span-2 justify-center" : ""}`}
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
