import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { TbWorld, TbNotes, TbCalendarTime, TbLayoutGrid, TbCode, TbMail, TbFileCv, TbPlayerPause, TbPlayerPlay } from "react-icons/tb";
import { projects } from "../components/MyProjectsData";
import { OSContext, ORDER, APP_OF, CV_URL, parseLocation, pressKey, reducedMotion } from "./system";
import Keyboard from "./Keyboard";
import Wallpaper from "./Wallpaper";
import Boot from "./Boot";
import Window from "./Window";
import AliCursor from "./AliCursor";
import Browser from "./apps/Browser";
import Notes from "./apps/Notes";
import Calendar from "./apps/Calendar";
import Code from "./apps/Code";
import Mail from "./apps/Mail";

const APPS = { browser: Browser, notes: Notes, calendar: Calendar, code: Code, mail: Mail };
const DOCK = [
  { page: "home", label: "Home", icon: TbWorld, color: "#2f7f9b" },
  { page: "about", label: "About", icon: TbNotes, color: "#b8862b" },
  { page: "experience", label: "Experience", icon: TbCalendarTime, color: "#b5531f" },
  { page: "projects", label: "Projects", icon: TbLayoutGrid, color: "#17694f" },
  { page: "skills", label: "Skills", icon: TbCode, color: "#2c3d40" },
  { page: "contact", label: "Contact", icon: TbMail, color: "#8a4a62" },
];
const BOOT_KEY = "laptop-booted";
const booted = () => {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
};

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);
  return <time className="tabular-nums whitespace-nowrap">Riyadh {now.toLocaleTimeString("en-US", { timeZone: "Asia/Riyadh", hour: "numeric", minute: "2-digit" })}</time>;
}

// هل العنصر تحت المؤشر (أو أحد آبائه) يقدر يتمرّر في هذا الاتجاه؟
function canScroll(el, dy) {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY)) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2) return true;
    }
  }
  return false;
}

export default function Laptop() {
  const location = useLocation();
  const navigate = useNavigate();
  const { page, projectId } = useMemo(() => parseLocation(location), [location]);
  const app = APP_OF[page];

  const [phase, setPhase] = useState(() => (booted() ? "desk" : "lid")); // lid → boot → desk
  const [auto, setAuto] = useState(() => !reducedMotion());
  const [tab, setTab] = useState(projectId ?? null); // آخر مشروع مفتوح يبقى كتبويب
  const screenRef = useRef(null);
  const state = useRef({});
  state.current = { page, projectId, auto, phase };

  if (projectId && projectId !== tab) setTab(projectId);

  const go = useCallback(
    (to) => {
      const path = to.startsWith("/") ? to : `/#${to}`;
      // تصفح علي التلقائي لا يملأ سجل الرجوع عند الزائر
      navigate(path, { replace: state.current.auto });
    },
    [navigate]
  );

  const closeTab = useCallback(() => {
    if (state.current.page === "project") go("projects");
    setTimeout(() => setTab(null), 0);
  }, [go]);

  const finishBoot = useCallback(() => {
    setPhase("desk");
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      /* التخزين محظور */
    }
  }, []);

  // أي تفاعل حقيقي من الزائر يوقف تصفح علي، ثم العجلة والأسهم والسحب تتنقل بين التطبيقات
  useEffect(() => {
    let lock = 0;
    const take = (e) => {
      if (!e.isTrusted || state.current.phase !== "desk" || e.target.closest?.("[data-auto-toggle]")) return;
      setAuto(false);
    };
    const step = (d) => {
      const { page: cur, projectId: pid, phase: ph } = state.current;
      if (ph !== "desk" || performance.now() < lock) return;
      if (cur === "project") {
        const i = projects.findIndex((p) => p.id === pid);
        go(`/projects/${projects[(i + d + projects.length) % projects.length].id}`);
      } else {
        const next = ORDER[Math.max(0, ORDER.indexOf(cur)) + d];
        if (!next) return;
        go(next);
      }
      lock = performance.now() + 900;
    };
    const onWheel = (e) => {
      take(e);
      const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : 0;
      if (Math.abs(dy) < 20) return;
      if (canScroll(e.target, dy)) {
        lock = Math.max(lock, performance.now() + 350);
        return;
      }
      if (state.current.page !== "project") step(dy > 0 ? 1 : -1);
    };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      take(e);
      if (["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") step(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") step(-1);
      else if (e.key === "Escape" && state.current.page === "project") go("projects");
    };
    let start = null;
    const onStart = (e) => {
      take(e);
      start = [e.touches[0].clientX, e.touches[0].clientY];
    };
    const onEnd = (e) => {
      if (!start || ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      const dx = e.changedTouches[0].clientX - start[0];
      const dy = e.changedTouches[0].clientY - start[1];
      start = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    };
    window.addEventListener("pointerdown", take);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", take);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [go]);

  const os = useMemo(() => ({ page, projectId, tab, go, closeTab, pressKey }), [page, projectId, tab, go, closeTab]);
  const App = app && APPS[app];
  const dockPage = page === "project" ? "projects" : page;

  return (
    <OSContext.Provider value={os}>
      <main className="room">
        <motion.div
          className="lid"
          initial={phase === "lid" ? { rotateX: -88 } : false}
          animate={{ rotateX: 0 }}
          transition={{ duration: 1.3, ease: [0.22, 0.8, 0.24, 1], delay: 0.25 }}
          onAnimationComplete={() => setPhase((p) => (p === "lid" ? "boot" : p))}
        >
          <span aria-hidden className="absolute top-[0.35rem] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#33454a]" />
          <div className="screen" ref={screenRef}>
            {phase === "desk" && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                <Wallpaper />

                <header className="absolute top-0 inset-x-0 h-8 z-40 flex items-center justify-between gap-3 px-3 md:px-4 text-[0.8rem] md:text-[0.85rem] bg-white/70">
                  <span className="font-semibold truncate">Ali Bin Shamlan</span>
                  <span className="flex items-center gap-3 md:gap-5">
                    <button data-auto-toggle onClick={() => setAuto((a) => !a)} className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium text-clay hover:bg-white">
                      {auto ? <TbPlayerPause aria-hidden /> : <TbPlayerPlay aria-hidden />}
                      {auto ? "Take over" : "Let Ali browse"}
                    </button>
                    <Clock />
                  </span>
                </header>

                <AnimatePresence>
                  {App && (
                    <Window key={app} id={app} screenRef={screenRef} dockPage={dockPage}>
                      <App />
                    </Window>
                  )}
                </AnimatePresence>

                <nav aria-label="Apps" className="absolute bottom-1.5 md:bottom-2 inset-x-0 z-40 flex justify-center pointer-events-none">
                  <ul className="pointer-events-auto flex items-end gap-0.5 md:gap-2 rounded-2xl bg-white/75 px-1.5 md:px-3 pt-1.5 pb-1">
                    {DOCK.map(({ page: p, label, icon: Icon, color }) => (
                      <li key={p}>
                        <button data-ali={`dock-${p}`} data-dock={p} onClick={() => go(p)} aria-current={dockPage === p ? "page" : undefined} className="group flex flex-col items-center w-[2.9rem] md:w-[4.6rem] rounded-xl">
                          <span className="grid place-items-center w-9 h-9 md:w-11 md:h-11 rounded-[0.7rem] text-white transition-transform duration-200 group-hover:-translate-y-1.5" style={{ background: color }}>
                            <Icon className="text-[1.25rem] md:text-[1.5rem]" aria-hidden />
                          </span>
                          <span className={`mt-0.5 text-[0.62rem] md:text-[0.78rem] leading-tight ${dockPage === p ? "font-semibold underline underline-offset-2 decoration-2 decoration-clay" : ""}`}>{label}</span>
                        </button>
                      </li>
                    ))}
                    <li>
                      <a href={CV_URL} target="_blank" rel="noopener noreferrer" className="group flex flex-col items-center w-[2.9rem] md:w-[4.6rem] rounded-xl">
                        <span className="grid place-items-center w-9 h-9 md:w-11 md:h-11 rounded-[0.7rem] bg-white text-clay ring-1 ring-line transition-transform duration-200 group-hover:-translate-y-1.5">
                          <TbFileCv className="text-[1.25rem] md:text-[1.5rem]" aria-hidden />
                        </span>
                        <span className="mt-0.5 text-[0.62rem] md:text-[0.78rem] leading-tight">Résumé</span>
                      </a>
                    </li>
                  </ul>
                </nav>

                <AliCursor on={auto} stateRef={state} screenRef={screenRef} go={go} />
              </motion.div>
            )}
            <AnimatePresence>{phase === "boot" && <Boot onDone={finishBoot} />}</AnimatePresence>
          </div>
        </motion.div>
        <Keyboard />
      </main>
    </OSContext.Provider>
  );
}
