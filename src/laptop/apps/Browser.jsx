import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TbArrowLeft, TbX } from "react-icons/tb";
import { projects } from "../../components/MyProjectsData";
import { useOS, reducedMotion } from "../system";
import { CloseButton } from "../Window";
import HomePage from "./HomePage";
import ProjectsPage from "./ProjectsPage";
import SitePage from "./SitePage";

const host = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

// العنوان يُكتب حرفاً حرفاً، وكل حرف يضيء مفتاحه على لوحة المفاتيح
function TypedUrl({ value }) {
  const { pressKey } = useOS();
  const [n, setN] = useState(value.length);
  const first = useRef(true);
  useEffect(() => {
    if (first.current || reducedMotion()) {
      first.current = false;
      setN(value.length);
      return;
    }
    let i = 0;
    setN(0);
    const id = setInterval(() => {
      pressKey(value[i]);
      setN(++i);
      if (i >= value.length) clearInterval(id);
    }, 26);
    return () => clearInterval(id);
  }, [value, pressKey]);
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden>{value.slice(0, n)}</span>
      {n < value.length && <span className="caret" />}
    </>
  );
}

function Tab({ on, onClick, onClose, children }) {
  return (
    <span className={`relative min-w-0 flex items-center rounded-t-lg ${on ? "bg-white" : "hover:bg-white/50"} ${onClose ? "" : "shrink-0"}`}>
      <button onClick={onClick} aria-current={on ? "page" : undefined} className={`h-9 px-3 md:px-4 truncate text-[0.85rem] md:text-[0.9rem] ${on ? "font-semibold" : ""}`}>
        {children}
      </button>
      {onClose && (
        <button onClick={onClose} aria-label="Close tab" className="mr-1 grid place-items-center w-6 h-6 rounded hover:bg-line">
          <TbX size={13} aria-hidden />
        </button>
      )}
    </span>
  );
}

export default function Browser() {
  const { page, projectId, tab, go, closeTab } = useOS();
  const project = projects.find((p) => p.id === projectId);
  const tabProject = projects.find((p) => p.id === tab);
  const url = page === "project" ? (project.demo ? host(project.demo) : `ali-shamlan.vercel.app/projects/${project.id}`) : page === "projects" ? "ali-shamlan.vercel.app/projects" : "ali-shamlan.vercel.app";

  return (
    <>
      <div className="flex-none flex items-end justify-between bg-chrome pl-2 pr-1.5 pt-1.5">
        <div className="flex min-w-0 gap-0.5">
          <Tab on={page === "home"} onClick={() => go("home")}>
            Ali Bin Shamlan
          </Tab>
          <Tab on={page === "projects"} onClick={() => go("projects")}>
            Projects
          </Tab>
          {tabProject && (
            <Tab on={page === "project"} onClick={() => go(`/projects/${tab}`)} onClose={closeTab}>
              {tabProject.title}
            </Tab>
          )}
        </div>
        <div className="pb-0.5">
          <CloseButton onClick={() => go("desktop")} />
        </div>
      </div>
      <div className="flex-none flex items-center gap-2 px-2.5 py-1.5 border-b border-line">
        <button onClick={() => go(page === "project" ? "projects" : "home")} disabled={page === "home"} aria-label="Back" className="grid place-items-center w-8 h-8 rounded-full hover:bg-chrome disabled:opacity-30">
          <TbArrowLeft size={18} aria-hidden />
        </button>
        <p className="flex-1 min-w-0 truncate rounded-full bg-chrome px-4 py-1 font-mono text-[0.82rem] md:text-[0.9rem]">
          <TypedUrl value={url} />
        </p>
      </div>
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div key={page + (projectId ?? "")} className="absolute inset-0 bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            {page === "project" ? <SitePage project={project} /> : page === "projects" ? <ProjectsPage /> : <HomePage />}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  );
}
