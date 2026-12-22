import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { projects } from "../components/MyProjectsData";
import { ORDER, pressTrackpad } from "./system";

let nextProject = 0;

// مؤشر علي: يتصفح اللابتوب بنفسه ويضغط الأزرار الحقيقية حتى يتدخل الزائر
export default function AliCursor({ on, stateRef, screenRef, go }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const press = useMotionValue(1);
  const [hello, setHello] = useState(true);

  useEffect(() => {
    if (!on) return;
    let alive = true;
    const timers = new Set();
    let hovered = null;
    const wait = (ms) => new Promise((r) => timers.add(setTimeout(r, ms)));
    const box = screenRef.current.getBoundingClientRect();
    if (!x.get()) {
      x.set(box.width * 0.62);
      y.set(box.height * 0.7);
    }
    const hover = (el) => {
      hovered?.classList.remove("ali-hover");
      hovered = el;
      el?.classList.add("ali-hover");
    };
    const moveTo = async (sel, fx = 0.5, fy = 0.6) => {
      const el = screenRef.current?.querySelector(sel);
      if (!el || !alive) return null;
      hover(null);
      const s = screenRef.current.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const tx = r.left - s.left + r.width * fx;
      const ty = Math.min(r.top - s.top + r.height * fy, s.height - 12);
      const dist = Math.hypot(tx - x.get(), ty - y.get());
      const d = Math.min(1.5, 0.45 + dist / 900);
      // منحنيان مختلفان للمحورين حتى يكون المسار مقوّساً مثل يد حقيقية
      animate(x, tx, { duration: d, ease: [0.45, 0.05, 0.2, 1] });
      animate(y, ty, { duration: d, ease: [0.25, 0.4, 0.3, 1] });
      await wait(d * 1000 + 80);
      return el;
    };
    const click = async (sel, fx, fy) => {
      const el = await moveTo(sel, fx, fy);
      if (!el || !alive) return false;
      hover(el);
      await wait(260);
      if (!alive) return false;
      animate(press, [1, 0.78, 1], { duration: 0.25 });
      pressTrackpad();
      await wait(110);
      if (!alive) return false;
      hover(null);
      el.click();
      return true;
    };

    const tour = {
      desktop: () => click('[data-ali="dock-home"]'),
      home: async () => {
        await wait(2600);
        await moveTo('[data-ali="hello"]', 0.75, 0.75);
        await wait(1400);
        await moveTo('[data-ali="model"]', 0.42, 0.62);
        await wait(2400);
        await click('[data-ali="see-projects"]');
      },
      projects: async () => {
        await wait(1300);
        const p = projects[nextProject++ % projects.length];
        await moveTo(`[data-ali="card-${projects[(nextProject + 5) % projects.length].id}"]`);
        await wait(700);
        await click(`[data-ali="card-${p.id}"]`);
      },
      project: async () => {
        await wait(900);
        await moveTo('[data-ali="site"]', 0.7, 0.55);
        await wait(7000);
        await moveTo('[data-ali="site-info"]', 0.5, 0.2);
        await wait(2200);
        await click('[data-ali="dock-skills"]');
      },
      skills: async () => {
        await wait(7500);
        await click('[data-ali="dock-experience"]');
      },
      experience: async () => {
        await wait(1800);
        await click('[data-ali="bar-1"]', 0.4);
        await wait(3600);
        await click('[data-ali="bar-0"]', 0.5);
        await wait(3000);
        await click('[data-ali="dock-about"]');
      },
      about: async () => {
        await wait(1500);
        await moveTo('[data-ali="note"]', 0.8, 0.7);
        await wait(4800);
        await click('[data-ali="dock-contact"]');
      },
      contact: async () => {
        await wait(1600);
        await moveTo('[data-ali="email"]', 0.7);
        await wait(3600);
        await click('[data-ali="dock-home"]');
      },
    };

    (async () => {
      await wait(900);
      while (alive) {
        const before = stateRef.current.page;
        await tour[before]();
        await wait(350);
        // لو لم يجد الزر لأي سبب ننتقل مباشرة حتى لا تتوقف الجولة
        if (alive && stateRef.current.page === before) go(ORDER[(ORDER.indexOf(before) + 1) % ORDER.length]);
        await wait(350);
      }
    })();
    const h = setTimeout(() => setHello(false), 9000);
    return () => {
      alive = false;
      clearTimeout(h);
      timers.forEach(clearTimeout);
      hover(null);
      setHello(false);
    };
  }, [on, go, screenRef, stateRef, x, y, press]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div aria-hidden className="absolute left-0 top-0 z-[60] pointer-events-none" style={{ x, y }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.svg width="26" height="28" viewBox="0 0 26 28" style={{ scale: press, originX: 0, originY: 0 }} className="drop-shadow-md">
            <path d="M2 2 L22 13.5 L12.6 15.4 L8 24.5 Z" fill="#b5531f" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </motion.svg>
          <span className="absolute left-5 top-5 w-max max-w-[13rem] rounded-lg rounded-tl-none bg-clay px-2.5 py-1 text-[0.85rem] font-medium leading-snug text-white">
            {hello ? "I'm Ali. Watch me browse, or click anywhere to take over." : "Ali"}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
