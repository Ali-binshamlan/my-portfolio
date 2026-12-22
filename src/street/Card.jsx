import { useLayoutEffect, useRef } from "react";
import { CV_URL, HREFS, T, works } from "./content";
import { firstOf, stops } from "./route";
import { Button, Chevron, Outline } from "./paper";

function contentOf(i, { go, open, summary }) {
  const { place, n } = stops[i];
  if (place === "home")
    return {
      tag: "h1",
      title: T.name,
      sub: T.role,
      body: T.about,
      hint: (
        <>
          <span className="pointer-coarse:hidden">{T.scroll}</span>
          <span className="hidden pointer-coarse:inline">{T.swipe}</span>
        </>
      ),
      actions: (
        <>
          <Button main onClick={() => go(firstOf("experience"))}>
            {T.start}
          </Button>
          <Button onClick={summary} seed={13}>
            {T.summary}
          </Button>
          <Button href={CV_URL} seed={12} className="narrow:!hidden short:!hidden">
            {T.resume}
          </Button>
        </>
      ),
    };
  if (place === "experience") return { title: T.years[n].title, sub: T.years[n].when, body: T.years[n].body };
  if (place === "projects") {
    const p = works[n];
    return {
      title: p.title,
      sub: p.title.includes(p.category) ? null : p.category,
      body: p.description,
      actions: (
        <>
          {p.demo && (
            <Button main href={p.demo}>
              {T.live}
            </Button>
          )}
          <Button main={!p.demo} seed={14} onClick={() => open(i)}>
            {T.details}
          </Button>
          <span className="ms-1 tabular-nums">{T.of(n + 1, works.length)}</span>
        </>
      ),
    };
  }
  if (place === "skills") return { title: T.skillsTitle, body: T.skills };
  return {
    title: T.contactTitle,
    actions: (
      <ul className="flex flex-wrap gap-x-5 gap-y-0 text-xl">
        {HREFS.map((href, k) => (
          <li key={href}>
            <a
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="inline-block py-1.5 text-pen underline decoration-2 underline-offset-4 hover:text-ink"
            >
              {T.links[k]}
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
            {T.resume}
          </a>
        </li>
      </ul>
    ),
  };
}

// بطاقة ورق صغيرة تظهر لما يوقف علي، في جهة اللوحة المعلقة
export default function Card({ i, out, go, open, summary, fold, setFold, note, onCover }) {
  const { tag: H = "h2", title, sub, body, hint, actions } = contentOf(i, { go, open, summary });
  const right = stops[i].side === 1;
  // في الجوال تنطوي البطاقة حتى يظهر علي كاملاً
  const more = fold ? "narrow:!hidden" : "";
  const hasMore = body || actions;
  // المشاريع لها صفحة تفاصيل، فيكفي أول النص. الباقي يظهر كاملاً
  const clamp = stops[i].place === "projects" ? "short:line-clamp-2 narrow:line-clamp-4 tiny:line-clamp-2" : "";
  // ارتفاع البطاقة يحدد أين يقف علي في الجوال
  const box = useRef(null);
  useLayoutEffect(() => {
    if (out) return;
    const ro = new ResizeObserver(() => box.current && onCover(window.innerHeight - box.current.offsetTop));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [out, onCover]);
  return (
    <section
      ref={box}
      className={`${out ? "card-out" : "card-in"} pointer-events-auto absolute bottom-[4.75rem] w-[min(27rem,40vw)] px-6 py-5 short:bottom-3 short:w-[min(24rem,44vw)] short:px-4 short:py-3 narrow:inset-x-3 narrow:bottom-[4.5rem] narrow:w-auto narrow:px-5 narrow:py-4 tiny:py-3 ${right ? "right-[4vw] short:right-[8.500rem]" : "left-[4vw] short:left-3"}`}
    >
      <Outline seed={20 + i} />
      <div className="relative">
        {hasMore && (
          <button
            onClick={() => setFold(!fold)}
            aria-label={T.fold}
            aria-expanded={!fold}
            className="absolute -end-3 -top-2 hidden size-11 place-items-center narrow:grid"
          >
            <Chevron up={fold} />
          </button>
        )}
        {note && <p className="mb-2.5 bg-sun px-2.5 py-1.5 leading-tight narrow:me-8">{note}</p>}
        <H className="narrow:pe-9 font-sign text-[2.1rem] leading-none text-balance rtl:leading-tight short:text-2xl narrow:text-3xl tiny:text-2xl">{title}</H>
        {sub && <p className="mt-1.5 text-xl leading-tight text-pen short:text-lg">{sub}</p>}
        {body && <p className={`${more} mt-2 leading-snug text-pretty ${clamp} short:text-base tiny:text-base`}>{body}</p>}
        {hint && <p className={`${more} mt-2 leading-snug short:hidden tiny:mt-1 tiny:text-base`}>{hint}</p>}
        {actions && <div className={`${more} mt-3.5 flex flex-wrap items-center gap-2.5 short:mt-2 tiny:mt-2.5`}>{actions}</div>}
      </div>
    </section>
  );
}
