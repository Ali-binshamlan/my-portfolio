import { projects } from "../components/MyProjectsData";
import projectsAr from "./projects.ar";
import { lang } from "./route";

export const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";

export const HREFS = [
  "mailto:alishamlan47@gmail.com",
  "https://wa.me/966531015711",
  "https://www.linkedin.com/in/ali-bin-shamlan-ba6237341/",
  "https://github.com/Ali-binshamlan",
];

const en = {
  name: "Ali Bin Shamlan",
  big: "ALI",
  role: "Software Engineer in Riyadh",
  about: "I build production web applications with Next.js, React and TypeScript.",
  scroll: "Scroll to walk with me. Scroll fast and I run.",
  swipe: "Swipe up to walk with me.",
  start: "Start walking",
  resume: "Résumé",
  live: "Open live site",
  details: "Details",
  of: (a, b) => `${a} of ${b}`,
  skillsTitle: "Tools I use every day",
  skills: "Next.js, React, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Bootstrap, Redux, REST APIs, Axios, Git and CI/CD.",
  contactTitle: "Let’s build something together",
  boards: ["Email", "WhatsApp", "LinkedIn", "GitHub"],
  links: ["alishamlan47@gmail.com", "WhatsApp", "LinkedIn", "GitHub"],
  map: "Map",
  here: "here",
  close: "Close",
  comma: ", ",
  builtWith: "Built with",
  features: "What it does",
  challenges: "What was hard",
  shot: (t, k) => `${t} screenshot ${k}`,
  prev: "Previous stop",
  next: "Next stop",
  sound: "Sound",
  other: "العربية",
  loaded: "loaded",
  places: { home: "Home", experience: "Experience", projects: "Projects", skills: "Skills", contact: "Contact" },
  years: [
    {
      year: "2023",
      sign: ["Tabayyun and Drobi", "Remote"],
      title: "Tabayyun and Drobi",
      when: "Remote, since January 2023",
      body: "Built the web interface for Tabayyun, an AI fraud prevention platform, and the website for Drobi, a Saudi ride-hailing and delivery app.",
    },
    {
      year: "2025",
      sign: ["Computer Engineering", "Hadramout University"],
      title: "Computer Engineering",
      when: "Hadramout University, 2025",
      body: "Bachelor’s degree, Yemen.",
    },
    {
      year: "2026",
      sign: ["Al-Ehtimam Office", "Saudi Arabia"],
      title: "Al-Ehtimam Office",
      when: "Saudi Arabia, since July 2026",
      body: "Software Engineer (Next.js), full-time. I build and maintain web applications, integrate REST APIs and tune performance for an environmental consulting office.",
    },
  ],
};

const ar = {
  name: "علي بن شملان",
  big: "علي",
  role: "مهندس برمجيات في الرياض",
  about: "أبني تطبيقات ويب جاهزة للاستخدام الفعلي، باستخدام Next.js و React و TypeScript.",
  scroll: "مرّر لنمشي معاً، ومرّر بسرعة لأركض.",
  swipe: "اسحب للأعلى لنمشي معاً.",
  start: "لنبدأ المشي",
  resume: "السيرة الذاتية",
  live: "افتح الموقع",
  details: "التفاصيل",
  of: (a, b) => `${a} من ${b}`,
  skillsTitle: "أدوات أستخدمها كل يوم",
  skills: "Next.js، React، TypeScript، JavaScript، HTML5، CSS3، Tailwind CSS، Bootstrap، Redux، REST APIs، Axios، Git، CI/CD.",
  contactTitle: "لنبنِ شيئاً معاً",
  boards: ["الإيميل", "واتساب", "لينكدإن", "GitHub"],
  links: ["alishamlan47@gmail.com", "واتساب", "لينكدإن", "GitHub"],
  map: "الخريطة",
  here: "هنا",
  close: "إغلاق",
  comma: "، ",
  builtWith: "التقنيات",
  features: "ماذا يقدّم",
  challenges: "أبرز التحديات",
  shot: (t, k) => `لقطة ${k} من ${t}`,
  prev: "المحطة السابقة",
  next: "المحطة التالية",
  sound: "الصوت",
  other: "English",
  loaded: "تم تحميله",
  places: { home: "الرئيسية", experience: "الخبرات", projects: "المشاريع", skills: "المهارات", contact: "التواصل" },
  years: [
    {
      year: "2023",
      sign: ["تبيّن ودروبي", "عن بُعد"],
      title: "تبيّن ودروبي",
      when: "عن بُعد، منذ يناير 2023",
      body: "بنيت واجهة موقع تبيّن، وهي منصة لمنع الاحتيال بالذكاء الاصطناعي، وموقع دروبي، وهو تطبيق سعودي للمشاوير والتوصيل.",
    },
    { year: "2025", sign: ["هندسة حاسوب", "جامعة حضرموت"], title: "هندسة حاسوب", when: "جامعة حضرموت، 2025", body: "درجة البكالوريوس، اليمن." },
    {
      year: "2026",
      sign: ["مكتب الاهتمام", "السعودية"],
      title: "مكتب الاهتمام",
      when: "السعودية، منذ يوليو 2026",
      body: "مهندس برمجيات (Next.js) بدوام كامل. أبني تطبيقات الويب وأطوّرها، وأربطها بواجهات REST، وأحسّن أداءها لمكتب استشارات بيئية.",
    },
  ],
};

// اللغة ثابتة طول الزيارة: تغييرها يفتح الصفحة من جديد لأن اللوحات نفسها تُرسم بها
export const T = lang === "ar" ? ar : en;
export const works = lang === "ar" ? projects.map((p) => ({ ...p, ...projectsAr[p.id] })) : projects;
