import { useEffect, useRef } from "react";
import { TbArrowLeft, TbArrowRight, TbExternalLink } from "react-icons/tb";
import { projects } from "../../components/MyProjectsData";
import { shots } from "../../components/shots";
import { reducedMotion, useOS } from "../system";

// ينزل في الموقع ببطء كأن أحداً يتصفحه، ويتوقف نهائياً عند لمس الزائر
function useAutoScroll(ref) {
  useEffect(() => {
    if (reducedMotion()) return;
    const el = ref.current;
    let raf, last, pos = 0, hold = 1400, stopped = false;
    const tick = (t) => {
      const dt = Math.min(60, t - (last ?? t));
      last = t;
      const max = el.scrollHeight - el.clientHeight;
      if (hold > 0) hold -= dt;
      else if (pos >= max) {
        pos = 0;
        hold = 2200;
        el.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        pos = Math.min(max, pos + dt * 0.11);
        el.scrollTop = pos;
        if (pos >= max) hold = 1500;
      }
      if (!stopped) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
    ["wheel", "pointerdown", "touchstart", "keydown"].forEach((e) => el.addEventListener(e, stop, { passive: true }));
    return () => {
      stop();
      ["wheel", "pointerdown", "touchstart", "keydown"].forEach((e) => el.removeEventListener(e, stop));
    };
  }, [ref]);
}

export default function SitePage({ project: p }) {
  const { go } = useOS();
  const view = useRef(null);
  useAutoScroll(view);
  const all = shots[p.id] ?? [];
  const wide = all.filter((s) => s.w >= 600);
  const narrow = all.filter((s) => s.w < 600); // لقطات الجوال
  const i = projects.indexOf(p);
  const near = (d) => projects[(i + d + projects.length) % projects.length];

  return (
    <div className="h-full grid grid-rows-[48%_1fr] md:grid-rows-1 md:grid-cols-[1fr_23rem]">
      <div ref={view} tabIndex={0} aria-label={`${p.title} screenshots`} data-ali="site" className="thin-scroll min-h-0 overflow-y-auto bg-chrome">
        {wide.map((s, k) => (
          <img key={s.src} src={s.src} width={s.w} height={s.h} alt={`${p.title} page ${k + 1}`} loading={k ? "lazy" : "eager"} draggable={false} className="block w-full h-auto" />
        ))}
        {narrow.length > 0 && (
          <div className="flex justify-center items-start gap-6 p-6 md:p-10">
            {narrow.map((s) => (
              <img key={s.src} src={s.src} width={s.w} height={s.h} alt={`${p.title} on a narrow screen`} loading="lazy" draggable={false} className="block w-[min(44%,18rem)] h-auto rounded-lg" />
            ))}
          </div>
        )}
      </div>

      <aside className="thin-scroll min-h-0 overflow-y-auto border-t md:border-t-0 md:border-l border-line px-5 py-4 md:p-6 flex flex-col" data-ali="site-info">
        <h1 className="font-display text-[1.8rem] md:text-[2.2rem] leading-[1.02]">{p.title}</h1>
        <p className="mt-1 font-medium text-clay">{p.category}</p>
        <p className="mt-3 leading-relaxed">{p.description}</p>
        <h2 className="mt-4 font-semibold">What it does</h2>
        <ul className="mt-1 list-disc pl-4 space-y-1 leading-snug marker:text-clay">
          {p.keyFeatures.slice(0, 4).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <h2 className="mt-4 font-semibold">Built with</h2>
        <p className="mt-1 leading-snug">{p.technologies.join(", ")}</p>
        <div className="mt-auto pt-5 flex items-center gap-2">
          {p.demo && (
            <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-palm px-4 py-2 font-medium text-white hover:bg-ink transition-colors">
              Open live site <TbExternalLink aria-hidden />
            </a>
          )}
          <span className="flex-1" />
          {[-1, 1].map((d) => (
            <button key={d} onClick={() => go(`/projects/${near(d).id}`)} aria-label={`${d < 0 ? "Previous" : "Next"} project: ${near(d).title}`} className="grid place-items-center w-10 h-10 rounded-lg ring-1 ring-inset ring-ink/25 hover:bg-chrome">
              {d < 0 ? <TbArrowLeft aria-hidden /> : <TbArrowRight aria-hidden />}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
