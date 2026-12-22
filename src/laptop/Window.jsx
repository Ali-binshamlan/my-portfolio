import { createContext, useContext, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { TbX } from "react-icons/tb";
import { useOS } from "./system";

const Settled = createContext(false);
// صحيحة بعد انتهاء حركة فتح النافذة (الـ 3D يقيس حجمه بعدها)
export const useSettled = () => useContext(Settled);

const SIZE = { browser: "md:w-[96%]", notes: "md:w-[66rem]", calendar: "md:w-[70rem]", code: "md:w-[62rem]", mail: "md:w-[66rem]" };
const TITLE = { notes: "About me", calendar: "Experience", code: "skills.ts", mail: "New message" };

// المسافة من وسط الشاشة إلى أيقونة التطبيق في الشريط: منها تخرج النافذة وإليها ترجع
function dockOffset(screen, page) {
  const icon = screen?.querySelector(`[data-dock="${page}"]`);
  if (!icon) return { x: 0, y: 300 };
  const s = screen.getBoundingClientRect();
  const r = icon.getBoundingClientRect();
  return { x: r.left + r.width / 2 - s.left - s.width / 2, y: r.top - s.top - s.height * 0.46 };
}

export default function Window({ id, dockPage, screenRef, children }) {
  const { go } = useOS();
  const [settled, setSettled] = useState(false);
  const [from, setFrom] = useState(() => dockOffset(screenRef.current, dockPage));
  useEffect(() => {
    // عند أول تشغيل لا يكون الشريط مرسوماً بعد، فنقيس من جديد لحركة الإغلاق
    setFrom(dockOffset(screenRef.current, dockPage));
  }, [dockPage, screenRef]);

  const away = { opacity: 0, scale: 0.08, x: from.x, y: from.y };
  return (
    <Settled.Provider value={settled}>
      <motion.section
        aria-label={TITLE[id] ?? "Browser"}
        className={`absolute z-20 inset-x-1.5 top-[2.35rem] bottom-[4.4rem] md:inset-x-0 md:mx-auto md:top-[2.9rem] md:bottom-[5.9rem] md:max-w-[96%] ${SIZE[id]} flex flex-col rounded-xl bg-white overflow-hidden shadow-[0_1.4rem_3rem_-1rem_rgba(28,43,45,.5)]`}
        initial={away}
        animate={{ opacity: 1, scale: 1, x: 0, y: 0, transition: { duration: 0.5, ease: [0.2, 0.85, 0.25, 1] } }}
        exit={{ ...away, transition: { duration: 0.32, ease: [0.6, 0, 0.9, 0.4] } }}
        onAnimationComplete={() => setSettled(true)}
      >
        {id !== "browser" && (
          <div className="flex-none h-10 flex items-center justify-between pl-4 pr-1.5 bg-chrome border-b border-line">
            <h1 className="text-[0.95rem] font-semibold">{TITLE[id]}</h1>
            <CloseButton onClick={() => go("desktop")} />
          </div>
        )}
        {children}
      </motion.section>
    </Settled.Provider>
  );
}

export function CloseButton({ onClick, label = "Close window" }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid place-items-center w-8 h-8 rounded-md hover:bg-line">
      <TbX aria-hidden />
    </button>
  );
}
