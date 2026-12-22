import { projects } from "../components/MyProjectsData";
import { CV_URL, LINKS, SKILLS, YEARS } from "./content";
import { firstOf, stops } from "./route";
import { Button, Outline } from "./paper";

function contentOf(i, { go, open }) {
  const { place, n } = stops[i];
  if (place === "home")
    return {
      tag: "h1",
      title: "Ali Bin Shamlan",
      sub: "Software Engineer in Riyadh",
      body: "I build production web applications with Next.js, React and TypeScript.",
      hint: (
        <>
          <span className="pointer-coarse:hidden">Scroll to walk with me. Scroll fast and I run.</span>
          <span className="hidden pointer-coarse:inline">Swipe up to walk with me.</span>
        </>
      ),
      actions: (
        <>
          <Button main onClick={() => go(firstOf("experience"))}>
            Start walking
          </Button>
          <Button href={CV_URL} seed={12}>
            Résumé
          </Button>
        </>
      ),
    };
  if (place === "experience") return { title: YEARS[n].title, sub: YEARS[n].when, body: YEARS[n].body };
  if (place === "projects") {
    const p = projects[n];
    return {
      title: p.title,
      sub: p.title.includes(p.category) ? null : p.category,
      body: p.description,
      actions: (
        <>
          {p.demo && (
            <Button main href={p.demo}>
              Open live site
            </Button>
          )}
          <Button main={!p.demo} seed={14} onClick={() => open(i)}>
            Details
          </Button>
          <span className="ml-1 tabular-nums">
            {n + 1} of {projects.length}
          </span>
        </>
      ),
    };
  }
  if (place === "skills") return { title: "Tools I use every day", body: SKILLS };
  return {
    title: "Let’s build something together",
    actions: (
      <ul className="flex flex-wrap gap-x-5 gap-y-0 text-xl">
        {LINKS.map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-block py-1.5 text-pen underline decoration-2 underline-offset-4 hover:text-ink"
            >
              {label}
            </a>
          </li>
        ))}
        <li>
          <a
            href={CV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block py-1.5 text-pen underline decoration-2 underline-offset-4 hover:text-ink"
          >
            Résumé
          </a>
        </li>
      </ul>
    ),
  };
}

// بطاقة ورق صغيرة تظهر لما يوقف علي، في جهة اللوحة المعلقة
export default function Card({ i, out, go, open }) {
  const { tag: H = "h2", title, sub, body, hint, actions } = contentOf(i, { go, open });
  const right = stops[i].side === 1;
  return (
    <section
      className={`${out ? "card-out" : "card-in"} pointer-events-auto absolute bottom-[4.75rem] w-[min(27rem,40vw)] px-6 py-5 short:bottom-3 short:w-[min(24rem,44vw)] short:px-4 short:py-3 narrow:inset-x-3 narrow:bottom-[4.5rem] narrow:w-auto narrow:px-5 narrow:py-4 tiny:py-3 ${right ? "right-[4vw] short:right-[8.500rem]" : "left-[4vw] short:left-3"}`}
    >
      <Outline seed={20 + i} />
      <div className="relative">
        <H className="font-sign text-[2.1rem] leading-none text-balance short:text-2xl narrow:text-3xl tiny:text-2xl">{title}</H>
        {sub && <p className="mt-1.5 text-xl leading-tight text-pen short:text-lg">{sub}</p>}
        {body && (
          <p className="mt-2 leading-snug text-pretty short:line-clamp-2 short:text-base narrow:line-clamp-4 tiny:line-clamp-2 tiny:text-base">{body}</p>
        )}
        {hint && <p className="mt-2 leading-snug short:hidden tiny:mt-1 tiny:text-base">{hint}</p>}
        {actions && <div className="mt-3.5 flex flex-wrap items-center gap-2.5 short:mt-2 tiny:mt-2.5">{actions}</div>}
      </div>
    </section>
  );
}
