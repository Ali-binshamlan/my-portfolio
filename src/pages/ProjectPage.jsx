import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowLeft, FaArrowRight, FaRocket, FaPlayCircle, FaCheck, FaPuzzlePiece, FaCode, FaTimes, FaExpand } from "react-icons/fa";
import { projects } from "../components/MyProjectsData";
import { Sticker, Chip, rise, stagger, Shapes } from "../deck/ui";

const TINTS = ["#d6ecff", "#ffe6c9", "#dcf6c8", "#ffd9d9", "#fff0b3", "#e5dcff", "#c9f1ea", "#ffe0f0", "#e0f0b8", "#d4e4ff"];
const hostOf = (url, fb) => {
  try {
    return new URL(url).host;
  } catch {
    return fb;
  }
};

function Lightbox({ images, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onMove]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] bg-ink/85 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 grid place-items-center w-11 h-11 rounded-full bg-white border-[3px] border-ink">
        <FaTimes />
      </button>
      {images.length > 1 && (
        <>
          <button onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label="Previous" className="absolute left-3 md:left-8 grid place-items-center w-12 h-12 rounded-full bg-white border-[3px] border-ink">
            <FaArrowLeft />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label="Next" className="absolute right-3 md:right-8 grid place-items-center w-12 h-12 rounded-full bg-white border-[3px] border-ink">
            <FaArrowRight />
          </button>
        </>
      )}
      <motion.img key={index} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} src={images[index]} alt="" onClick={(e) => e.stopPropagation()} className="max-h-[88vh] max-w-[92vw] rounded-xl border-[3px] border-ink object-contain bg-white" />
    </motion.div>
  );
}

function Gallery({ images, host, onOpen }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [tall, setTall] = useState({});
  const n = images.length;

  useEffect(() => {
    if (hover || n < 2) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 4200);
    return () => clearInterval(id);
  }, [hover, n]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") setI((x) => (x + 1) % n);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n]);

  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} className="w-full">
      <Sticker className="overflow-hidden" shadow={10} color="#fff">
        <div className="flex items-center gap-1.5 px-3 h-8 bg-ink">
          <span className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <span className="w-3 h-3 rounded-full bg-[#27c93f]" />
          <span className="ml-2 flex-1 truncate rounded bg-white/15 px-2 text-[11px] leading-5 text-white/80 font-mono">{host}</span>
        </div>
        <button type="button" onClick={() => onOpen(i)} aria-label="Open screenshot full screen" className="group relative block w-full aspect-[16/10] max-h-[48vh] lg:max-h-[56vh] overflow-hidden bg-sky">
          <AnimatePresence initial={false}>
            <motion.img
              key={i}
              src={images[i]}
              alt=""
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.45 }}
              onLoad={(e) => setTall((t) => ({ ...t, [i]: e.target.naturalHeight / e.target.naturalWidth > 1.8 }))}
              className={`absolute inset-0 w-full h-full object-cover object-top ${tall[i] ? "animate-[screen-scroll_14s_ease-in-out_infinite_alternate]" : ""}`}
            />
          </AnimatePresence>
          <span className="absolute bottom-3 right-3 grid place-items-center w-9 h-9 rounded-full bg-white border-2 border-ink opacity-0 group-hover:opacity-100 transition">
            <FaExpand size={12} />
          </span>
        </button>
      </Sticker>
      {n > 1 && (
        <div className="flex items-center justify-center gap-3 mt-5">
          <button onClick={() => setI((x) => (x - 1 + n) % n)} aria-label="Previous screenshot" className="grid place-items-center w-10 h-10 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] active:translate-y-1 transition">
            <FaArrowLeft size={12} />
          </button>
          <div className="flex gap-2">
            {images.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Screenshot ${k + 1}`} className={`h-3 rounded-full border-2 border-ink transition-all ${k === i ? "w-8 bg-coral" : "w-3 bg-white"}`} />
            ))}
          </div>
          <button onClick={() => setI((x) => (x + 1) % n)} aria-label="Next screenshot" className="grid place-items-center w-10 h-10 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] active:translate-y-1 transition">
            <FaArrowRight size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

const tabsDef = [
  { id: "tech", label: "Tech", icon: FaCode },
  { id: "features", label: "Features", icon: FaCheck },
  { id: "challenges", label: "Challenges", icon: FaPuzzlePiece },
];

export default function ProjectPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const idx = projects.findIndex((p) => p.id === projectId);
  const project = projects[idx];
  const [tab, setTab] = useState("tech");
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => setTab("tech"), [projectId]);

  const images = project ? (project.screenshots?.length ? project.screenshots : [project.image]) : [];
  const move = useCallback((d) => setLightbox((i) => (i + d + images.length) % images.length), [images.length]);
  const close = useCallback(() => setLightbox(null), []);
  const back = () => navigate("/#projects");

  if (!project) {
    return (
      <div className="fixed inset-0 grid place-items-center bg-cream text-center px-6">
        <div>
          <p className="font-display font-bold text-3xl mb-4">404 · project not found</p>
          <button onClick={back} className="px-6 py-3 rounded-full bg-coral text-white font-display font-semibold shadow-[0_5px_0_#a8420a]">
            Back to projects
          </button>
        </div>
      </div>
    );
  }

  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const bg = TINTS[idx % TINTS.length];
  const host = hostOf(project.demo, `${project.id}.app`);
  const list = tab === "features" ? project.keyFeatures : tab === "challenges" ? project.challenges : null;

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden text-ink" style={{ background: bg }}>
      <Shapes colors={["#ffffff", "#ff7a2f", "#3d9bff", "#5cc24a", "#ffd23f"]} />

      {/* الشريط العلوي */}
      <header className="fixed top-3 md:top-4 inset-x-3 md:inset-x-6 z-40 flex items-center justify-between gap-3">
        <button onClick={back} className="inline-flex items-center gap-2 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] px-4 py-2 font-display font-semibold">
          <FaArrowLeft size={12} /> <span className="hidden sm:inline">All projects</span>
          <span className="sm:hidden">Back</span>
        </button>
        <div className="flex items-center gap-2 md:gap-3">
          <span className="font-display font-bold text-lg md:text-2xl mr-1">
            {String(idx + 1).padStart(2, "0")}
            <span className="text-sm opacity-60"> / {String(projects.length).padStart(2, "0")}</span>
          </span>
          {[
            { p: prev, icon: FaArrowLeft, label: "Previous project" },
            { p: next, icon: FaArrowRight, label: "Next project" },
          ].map(({ p, icon: Icon, label }) => (
            <button key={label} onClick={() => navigate(p.detailsUrl)} aria-label={`${label}: ${p.title}`} title={p.title} className="grid place-items-center w-11 h-11 rounded-full bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] active:translate-y-1 transition">
              <Icon size={13} />
            </button>
          ))}
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={project.id}
          variants={stagger}
          initial="hidden"
          animate="show"
          className="relative min-h-full max-w-7xl mx-auto px-5 md:px-12 pt-[84px] pb-8 grid lg:grid-cols-[0.95fr_1.05fr] gap-6 lg:gap-12 items-center content-center"
        >
          <div className="order-2 lg:order-1">
            <motion.div variants={rise} className="flex items-center gap-3 mb-2">
              {project.image && (
                <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white border-[3px] border-ink shadow-[0_4px_0_#1f3a5f] p-1.5">
                  <img src={project.image} alt="" className="max-w-full max-h-full object-contain" />
                </span>
              )}
              {project.category && <Chip color="#5cc24a">{project.category}</Chip>}
            </motion.div>
            <motion.h1 variants={rise} className="font-display font-bold leading-[0.95] text-[clamp(2.6rem,7vw,5.5rem)]">
              {project.title}
            </motion.h1>
            <motion.p variants={rise} className="mt-3 text-[15px] md:text-lg font-semibold text-ink/85 leading-relaxed max-w-xl">
              {project.description}
            </motion.p>

            <motion.div variants={rise} className="flex flex-wrap gap-3 mt-4">
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-coral text-white font-display font-semibold text-lg shadow-[0_6px_0_#a8420a] active:translate-y-1 transition">
                  <FaRocket /> Live Demo
                </a>
              )}
              {project.ved && (
                <a href={project.ved} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border-[3px] border-ink text-ink font-display font-semibold text-lg shadow-[0_6px_0_#1f3a5f] active:translate-y-1 transition">
                  <FaPlayCircle /> How It Works
                </a>
              )}
            </motion.div>

            {/* تبويبات */}
            <motion.div variants={rise} className="mt-5">
              <div className="flex gap-2 mb-3">
                {tabsDef
                  .filter((t) => t.id === "tech" || (t.id === "features" && project.keyFeatures?.length) || (t.id === "challenges" && project.challenges?.length))
                  .map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      aria-pressed={tab === id}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-[3px] border-ink font-display font-semibold text-sm md:text-base transition ${tab === id ? "bg-ink text-white" : "bg-white shadow-[0_4px_0_#1f3a5f]"}`}
                    >
                      <Icon size={13} /> {label}
                    </button>
                  ))}
              </div>
              <Sticker className="p-4 md:p-5 min-h-[150px]" color="#fff8e6" shadow={7}>
                <AnimatePresence mode="wait">
                  <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    {list ? (
                      <ol className="space-y-1.5">
                        {list.map((it, k) => (
                          <li key={k} className="flex gap-2.5 text-[13px] md:text-[15px] font-semibold text-ink/90">
                            <span className="shrink-0 grid place-items-center w-6 h-6 rounded-md bg-sun border-2 border-ink font-display font-bold text-xs">{k + 1}</span>
                            {it}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {project.technologies?.map((t) => (
                          <Chip key={t} color="#fff" className="!text-sm !px-3.5 !py-1.5">{t}</Chip>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </Sticker>
            </motion.div>
          </div>

          <motion.div variants={rise} className="order-1 lg:order-2">
            <Gallery key={project.id} images={images} host={host} onOpen={setLightbox} />
          </motion.div>
        </motion.main>
      </AnimatePresence>

      <AnimatePresence>{lightbox !== null && <Lightbox images={images} index={lightbox} onClose={close} onMove={move} />}</AnimatePresence>
    </div>
  );
}
