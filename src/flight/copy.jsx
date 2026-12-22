import { TbArrowUpRight } from "react-icons/tb";
import { projects } from "../components/MyProjectsData";
import { first, stops } from "./journey";

export const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
const LINKS = [
  ["alishamlan47@gmail.com", "mailto:alishamlan47@gmail.com"],
  ["WhatsApp", "https://wa.me/966531015711"],
  ["LinkedIn", "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/"],
  ["GitHub", "https://github.com/Ali-binshamlan"],
];

const Hi = ({ children }) => <span className="text-white">{children}</span>;
// كلمات مثل E-Commerce لا تنقسم على سطرين
const whole = (t) => t.split(" ").map((w, i) => (w.includes("-") ? <span key={i} className="whitespace-nowrap">{i ? " " : ""}{w} </span> : `${i ? " " : ""}${w}`));
const ext = { target: "_blank", rel: "noopener noreferrer" };
export const button = "pointer-events-auto inline-flex items-center gap-2 bg-white px-5 py-3 short:py-2 text-base font-medium text-night transition-colors hover:bg-sun wide:lg:px-6 wide:lg:text-lg";

const YEARS = [
  {
    lines: [<Hi key="a">Tabayyun and Drobi</Hi>, "Remote, since January 2023"],
    body: "Built the web interface for Tabayyun, an AI fraud prevention platform, and the website for Drobi, a Saudi ride-hailing and delivery app.",
  },
  {
    lines: [<Hi key="a">Computer Engineering</Hi>, "Hadramout University, 2025"],
    body: "Bachelor’s degree, Yemen.",
  },
  {
    lines: [<Hi key="a">Al-Ehtimam Office</Hi>, "Saudi Arabia, since July 2026"],
    body: "Software Engineer (Next.js), full-time. I build and maintain web applications, integrate REST APIs and tune performance for an environmental consulting office.",
  },
];

// نص كل محطة: سطور العنوان، ثم السطر الصغير، ثم الأزرار
export function copyFor(i, go) {
  const s = stops[i];
  if (s.world === "home")
    return {
      tag: "h1",
      big: true,
      lines: [<Hi key="a">Ali Bin Shamlan</Hi>, "Software Engineer", "in Riyadh"],
      body: "I build production web applications with Next.js, React and TypeScript.",
      actions: (
        <button onClick={() => go(first.exp)} className={button}>
          Take off
        </button>
      ),
    };
  if (s.world === "exp") return YEARS[s.n];
  if (s.world === "work") {
    const p = projects[s.n];
    return {
      tight: true,
      lines: [<Hi key="a">{p.title}</Hi>, ...(p.title.includes(p.category) ? [] : [whole(p.category)])],
      body: p.description,
      actions: (
        <>
          {p.demo && (
            <a href={p.demo} {...ext} className={button}>
              Open live site <TbArrowUpRight aria-hidden />
            </a>
          )}
          <span className="tabular-nums">
            {s.n + 1} of {projects.length}
          </span>
        </>
      ),
    };
  }
  if (s.world === "skills")
    return {
      lines: ["The tools I use", <Hi key="a">every day</Hi>],
      body: "Next.js, React, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Bootstrap, Redux, REST APIs, Axios, Git and CI/CD.",
    };
  return {
    big: true,
    lines: ["Let’s build", <Hi key="a">something together</Hi>],
    actions: (
      <ul className="grid gap-x-6 wide:gap-x-10 gap-y-1 text-lg short:grid-cols-[auto_auto] short:justify-start narrow:grid-cols-[auto_auto] narrow:justify-start wide:lg:text-2xl">
        {LINKS.map(([label, href]) => (
          <li key={label}>
            <a href={href} {...(href.startsWith("http") ? ext : {})} className="pointer-events-auto inline-block py-1 text-white underline decoration-white/35 underline-offset-[6px] transition-colors hover:decoration-white">
              {label}
            </a>
          </li>
        ))}
      </ul>
    ),
  };
}
