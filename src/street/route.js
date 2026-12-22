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
export const PLACES = [
  ["home", "Home"],
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];
export const firstOf = (place) => stops.findIndex((s) => s.place === place);

export const pathOf = (i) => {
  const s = stops[i];
  if (s.place === "projects") return `/projects/${s.id}`;
  return s.place === "home" ? "/" : `/#${s.place}`;
};
export const stopOf = ({ pathname, hash }) => {
  const id = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const i = stops.findIndex((s) => s.id && s.id === id);
  if (i > 0) return i;
  if (pathname.startsWith("/projects")) return firstOf("projects");
  return Math.max(0, firstOf(hash.slice(1)));
};
