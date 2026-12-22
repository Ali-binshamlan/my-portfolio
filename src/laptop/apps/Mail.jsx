import { useState } from "react";
import { TbBrandGithub, TbBrandLinkedin, TbBrandWhatsapp, TbMail, TbSend } from "react-icons/tb";
import { EMAIL } from "../system";

const links = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}`, icon: TbMail },
  { label: "WhatsApp", value: "+966 53 101 5711", href: "https://wa.me/966531015711", icon: TbBrandWhatsapp },
  { label: "LinkedIn", value: "ali-bin-shamlan", href: "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/", icon: TbBrandLinkedin },
  { label: "GitHub", value: "Ali-binshamlan", href: "https://github.com/Ali-binshamlan", icon: TbBrandGithub },
];

function Row({ label, ...input }) {
  return (
    <label className="flex items-center gap-3 border-b border-line px-4 md:px-7 focus-within:bg-chrome">
      <span className="w-14 md:w-20 flex-none text-ink/70">{label}</span>
      <input {...input} className="flex-1 min-w-0 bg-transparent py-2.5 md:py-3.5 text-[1rem] md:text-[1.1rem] outline-none placeholder:text-ink/45" />
    </label>
  );
}

export default function Mail() {
  const [data, setData] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const change = (e) => setData((d) => ({ ...d, [e.target.name]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio message from ${data.name}`);
    const body = encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };
  return (
    <div className="thin-scroll flex-1 min-h-0 overflow-y-auto flex flex-col md:grid md:grid-cols-[1fr_21rem]">
      <form onSubmit={submit} className="flex-1 flex flex-col">
        <p className="flex items-center gap-3 border-b border-line px-4 md:px-7 py-2.5 md:py-3.5 md:text-[1.1rem]">
          <span className="w-14 md:w-20 flex-none text-ink/70">To</span>
          <span className="font-medium">Ali Bin Shamlan</span>
        </p>
        <Row label="Name" name="name" value={data.name} onChange={change} required placeholder="Your name" autoComplete="name" />
        <Row label="Email" name="email" type="email" value={data.email} onChange={change} required placeholder="you@company.com" autoComplete="email" />
        <textarea name="message" value={data.message} onChange={change} required aria-label="Message" placeholder="What are you building?" className="flex-1 min-h-[5.5rem] resize-none bg-transparent px-4 md:px-7 py-4 md:py-5 text-[1rem] md:text-[1.2rem] leading-relaxed outline-none focus:bg-chrome placeholder:text-ink/45" />
        <div className="flex flex-wrap items-center gap-3 px-4 md:px-7 pb-4 md:pb-6 pt-3">
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-palm px-5 py-2.5 md:text-[1.1rem] font-medium text-white hover:bg-ink transition-colors">
            Send message <TbSend aria-hidden />
          </button>
          {sent && (
            <p role="status" className="text-[0.95rem]">
              Your email app should open now. If it doesn&apos;t, write to {EMAIL}.
            </p>
          )}
        </div>
      </form>
      <ul className="flex-none grid grid-cols-2 md:grid-cols-1 content-center gap-1 border-t md:border-t-0 md:border-l border-line p-3 md:p-6">
        {links.map(({ label, value, href, icon: Icon }) => (
          <li key={label}>
            <a href={href} data-ali={label === "Email" ? "email" : undefined} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg p-2 md:p-3 hover:bg-chrome">
              <Icon className="flex-none text-[1.4rem] md:text-[1.7rem] text-clay" aria-hidden />
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{label}</span>
                <span className="hidden md:block truncate">{value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
