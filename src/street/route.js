import { projects } from "../components/MyProjectsData";

// محطات الطريق بالأمتار: علي يمشي على خط واحد، وكل محطة مكان يقف عنده
const GAP = 6;
const EXP = 14.6;
const WORK = EXP + 3 * GAP + 4;
const PLAZA = WORK + (projects.length - 1) * GAP + 15;

export const stops = [
  { place: "home", at: 5.5 },
  ...[0, 1, 2].map((n) => ({ place: "experience", n, at: EXP + n * GAP, side: n % 2 ? 1 : -1 })),
  ...projects.map((p, n) => ({ place: "projects", n, id: p.id, at: WORK + n * GAP, side: n % 2 ? 1 : -1 })),
  { place: "skills", at: PLAZA },
  { place: "contact", at: PLAZA + 17 },
];
export const LAST = stops.length - 1;
export const PLACES = ["home", "experience", "projects", "skills", "contact"];
export const firstOf = (place) => stops.findIndex((s) => s.place === place);

// النسخة العربية تحت /ar
export const langOf = (pathname) => (/^\/ar(\/|$)/.test(pathname) ? "ar" : "en");
export const lang = langOf(window.location.pathname);
export const pathOf = (i, to = lang) => {
  const s = stops[i];
  const root = to === "ar" ? "/ar" : "";
  if (s.place === "projects") return `${root}/projects/${s.id}`;
  return (root || "/") + (s.place === "home" ? "" : `#${s.place}`);
};
// الملخص السريع له رابط مباشر يصلح للإرسال
export const summaryPath = (to = lang) => `${to === "ar" ? "/ar" : ""}/summary`;
export const isSummary = ({ pathname }) => /^(\/ar)?\/summary\/?$/.test(pathname);
// رابط مشروع غير موجود، مثل عنوان مكتوب غلط
export const isMissing = ({ pathname }) => {
  const id = pathname.match(/^(?:\/ar)?\/projects\/([^/]+)/)?.[1];
  return !!id && !stops.some((s) => s.id === id);
};
export const stopOf = ({ pathname: full, hash }) => {
  const pathname = full.replace(/^\/ar(?=\/|$)/, "");
  const id = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const i = stops.findIndex((s) => s.id && s.id === id);
  if (i > 0) return i;
  if (pathname.startsWith("/projects")) return firstOf("projects");
  return Math.max(0, firstOf(hash.slice(1)));
};
