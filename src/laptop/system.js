import { createContext, useContext } from "react";
import { projects } from "../components/MyProjectsData";

export const OSContext = createContext(null);
export const useOS = () => useContext(OSContext);

export const CV_URL = "/Ali-Bin-Shamlan_CV.pdf";
export const EMAIL = "alishamlan47@gmail.com";

// ترتيب التصفح بالعجلة والأسهم
export const ORDER = ["home", "about", "experience", "projects", "skills", "contact"];
// أي نافذة تعرض كل صفحة (الرئيسية والمشاريع داخل المتصفح نفسه)
export const APP_OF = { home: "browser", projects: "browser", project: "browser", about: "notes", experience: "calendar", skills: "code", contact: "mail", desktop: null };

// العنوان هو مصدر الحقيقة: زر الرجوع في متصفح الزائر يعمل طبيعياً
export function parseLocation({ pathname, hash }) {
  const m = pathname.match(/^\/projects\/([^/]+)/);
  if (m && projects.some((p) => p.id === m[1])) return { page: "project", projectId: m[1] };
  const h = hash.replace("#", "");
  if (h === "education") return { page: "experience" };
  if (h === "desktop" || ORDER.includes(h)) return { page: h };
  return { page: "home" };
}

// الضغط على لوحة المفاتيح المرسومة
export function pressKey(k) {
  window.dispatchEvent(new CustomEvent("laptop-key", { detail: k }));
}
export function pressTrackpad() {
  window.dispatchEvent(new CustomEvent("laptop-pad"));
}

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
