import { useLayoutEffect, useRef } from "react";
import { CV_URL, HREFS, T, works } from "./content";
import { Slots } from "./Found";
import { Button, Outline } from "./paper";
import { firstOf, lang, PLACES, stops, summaryPath } from "./route";
import shots from "./shots.json";
import { hintOf } from "./symbols";

// ورقة تنفتح فوق الحارة. <dialog> يتكفل بـ Esc وحصر التركيز
function Sheet({ label, onClose, className, children }) {
  const ref = useRef(null);
  // قبل إزالة الورقة من الصفحة، حتى يرجع التركيز للزر الذي فتحها
  useLayoutEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`fixed inset-0 m-auto overflow-visible bg-transparent text-ink ${className}`}
    >
      <Outline seed={31} loose={0.7} />
      <div className="relative h-full">{children}</div>
      <Button onClick={onClose} seed={33} className="!absolute end-4 top-4">
        {T.close}
      </Button>
    </dialog>
  );
}

const List = ({ title, items }) => (
  <>
    <h3 className="mt-7 font-sign text-2xl">{title}</h3>
    <ul className="mt-2 space-y-2 leading-snug">
      {items.map((t) => (
        <li key={t} className="relative ps-6 before:absolute before:start-1 before:top-[.55em] before:h-1 before:w-3 before:-rotate-6 before:bg-pen">
          {t}
        </li>
      ))}
    </ul>
  </>
);

export function Details({ i, onClose }) {
  const p = works[stops[i].n];
  return (
    <Sheet label={p.title} onClose={onClose} className="h-[min(92svh,60rem)] w-[min(94vw,76rem)]">
      <div className="absolute inset-x-1 inset-y-2 touch-pan-y overflow-y-auto overscroll-contain px-5 py-6 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:px-9 md:py-8">
        <div>
          <h2 className="pe-24 font-sign text-4xl leading-none text-balance rtl:leading-tight md:pe-0 md:text-5xl">{p.title}</h2>
          {!p.title.includes(p.category) && <p className="mt-2 text-2xl text-pen">{p.category}</p>}
          {p.goal && (
            <p className="mt-4 border-s-4 border-sun ps-3 text-xl leading-snug text-pretty">
              <strong className="block font-sign text-2xl font-normal">{T.goal}</strong>
              {p.goal}
            </p>
          )}
          <p className="mt-4 text-xl leading-snug text-pretty">{p.description}</p>
          {p.demo && (
            <Button main href={p.demo} className="mt-5">
              {T.live}
            </Button>
          )}
          {p.files && (
            <Button main href={p.files} className="mt-5">
              {T.files}
            </Button>
          )}
          <h3 className="mt-7 font-sign text-2xl">{T.builtWith}</h3>
          <p className="mt-1 leading-snug">{p.technologies.join(T.comma)}</p>
          <List title={T.features} items={p.keyFeatures} />
          <List title={T.challenges} items={p.challenges} />
        </div>
        <div className="mt-9 space-y-6 md:mt-14">
          {shots[p.id].map(([w, h], k) => (
            <div key={k} className="relative p-2" style={{ maxWidth: w + 16 }}>
              <Outline seed={50 + k} loose={0.5} fill="#fff" />
              <img src={`/shots/${p.id}-${k + 1}.webp`} width={w} height={h} loading="lazy" alt={T.shot(p.title, k + 1)} className="relative h-auto w-full" />
            </div>
          ))}
        </div>
      </div>
    </Sheet>
  );
}

const Line = ({ title, when }) => (
  <li>
    <span className="block text-xl leading-tight">{title}</span>
    <span className="text-pen">{when}</span>
  </li>
);

// صفحة واحدة لمن لا يملك وقتاً للمشي: من هو علي، وأين عمل، وثلاثة مشاريع، وكيف تتواصل معه
export function Summary({ onClose, onDetails, onProjects }) {
  const [freelance, degree, office] = T.years;
  const other = lang === "ar" ? "en" : "ar";
  const link = "text-pen underline decoration-2 underline-offset-4 hover:text-ink";
  return (
    <Sheet label={T.summary} onClose={onClose} className="h-fit w-[min(94vw,70rem)]">
      <div className="max-h-[92svh] touch-pan-y overflow-y-auto overscroll-contain px-5 py-6 md:grid md:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] md:gap-x-12 md:px-10 md:py-9">
        <div>
          <h2 className="pe-24 font-sign text-4xl leading-none text-balance rtl:leading-tight md:pe-0 md:text-5xl">{T.name}</h2>
          <p className="mt-1.5 text-2xl text-pen">{T.role}</p>
          <p className="mt-3 text-xl leading-snug text-pretty">{T.pitch}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 text-xl">
            {HREFS.map((href, k) => (
              <li key={href}>
                <a href={href} {...(k ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`inline-block py-1.5 ${link}`}>
                  {T.links[k]}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <Button main href={CV_URL} seed={81}>
              {T.resume}
            </Button>
            <Button href={summaryPath(other)} hrefLang={other} lang={other} seed={82}>
              {T.other}
            </Button>
          </div>
          <h3 className="mt-6 font-sign text-2xl">{T.places.experience}</h3>
          <ul className="mt-1.5 space-y-2 leading-tight">
            {[office, freelance, degree].map((y) => (
              <Line key={y.year} {...y} />
            ))}
          </ul>
        </div>
        <div className="mt-7 md:mt-14">
          <h3 className="font-sign text-2xl">{T.topProjects}</h3>
          <ul className="mt-3 space-y-4">
            {works.slice(0, 3).map((p, n) => (
              <li key={p.id} className="flex gap-4">
                <div className="relative size-24 shrink-0 p-1.5 md:size-26">
                  <Outline seed={84 + n} loose={2} fill="#fff" />
                  <img src={`/street/${p.id}.webp`} width="800" height="800" alt="" className="relative h-full w-full object-cover object-top" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xl leading-tight">{p.title}</h4>
                  <p className="mt-0.5 line-clamp-2 leading-snug">{p.description}</p>
                  <p className="flex flex-wrap gap-x-5">
                    {p.demo && (
                      <a href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`${T.live}: ${p.title}`} className={`py-1 ${link}`}>
                        {T.live}
                      </a>
                    )}
                    <button onClick={() => onDetails(firstOf("projects") + n)} aria-label={`${T.details}: ${p.title}`} className={`py-1 ${link}`}>
                      {T.details}
                    </button>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <Button onClick={onProjects} seed={88} className="mt-4">
            {T.allProjects(works.length)}
          </Button>
          <h3 className="mt-6 font-sign text-2xl">{T.places.skills}</h3>
          <p className="mt-1 leading-snug text-pretty">{T.skills}</p>
        </div>
      </div>
    </Sheet>
  );
}

// رسمة صغيرة لكل مكان على الخريطة
const ICONS = {
  home: "M9 41V20C9 12 14 7 24 7S39 12 39 20V41M4 41H44M24 8V41M20 26V29M28 26V29",
  experience: "M6 7H42M11 7V41L24 34L37 41V7M18 17H30M18 24H30",
  projects: "M3 8C16 12 32 12 45 8M9 11V41H39V11M14 17H34V31H14ZM19 36H29",
  skills: "M24 4L38 19L24 36L10 19ZM24 4V36M10 19H38M24 36C20 40 28 42 24 46",
  contact: "M24 4V45M10 9H34L40 14L34 19H10ZM38 24H15L9 29L15 34H38Z",
};

export function MapSheet({ place, go, onClose, onSummary, onTour, found }) {
  return (
    <Sheet label={T.map} onClose={onClose} className="h-fit w-[min(92vw,58rem)]">
      <div className="max-h-[94svh] touch-pan-y overflow-y-auto overscroll-contain px-6 py-7 tiny:py-5 md:px-10 md:py-9 short:px-5 short:py-4">
        <h2 className="font-sign text-4xl leading-none rtl:leading-tight">{T.map}</h2>
        <nav className="relative mt-7 tiny:mt-5 short:mt-4">
          <svg aria-hidden viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-[8%] top-6 hidden h-10 w-[84%] row:block short:top-3">
            <path
              d="M0 10C12 0 18 20 30 11S52 2 62 11S88 18 100 8"
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="3"
              strokeDasharray="10 9"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <ul className="relative grid gap-1 row:grid-cols-5">
            {PLACES.map((id, k) => (
              <li key={id}>
                <button
                  onClick={() => {
                    go(firstOf(id));
                  }}
                  aria-current={id === place ? "location" : undefined}
                  className="group flex w-full items-center gap-4 py-1 text-2xl row:flex-col row:gap-2 short:text-lg"
                >
                  <span className="relative grid size-16 place-items-center tiny:size-13 md:size-22 short:!size-16">
                    <Outline
                      seed={75 + k}
                      loose={4}
                      fill={id === place ? "var(--color-sun)" : "var(--color-paper)"}
                      className="group-hover:[&_path:first-of-type]:[fill:var(--color-sun)]"
                    />
                    <svg
                      aria-hidden
                      viewBox="0 0 48 48"
                      className="relative size-9 md:size-12 short:!size-9"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    >
                      <path d={ICONS[id]} />
                    </svg>
                  </span>
                  <span>
                    {T.places[id]}
                    {id === place && <span className="text-pen"> ({T.here})</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 tiny:mt-3 tiny:gap-y-2.5 short:mt-2 short:gap-x-4">
          <div className="flex flex-wrap gap-2.5 tiny:gap-1.5">
            <Button onClick={onTour} seed={77} className="tiny:!px-2 tiny:!text-base">
              {T.tour}
            </Button>
            <Button onClick={onSummary} seed={76} className="tiny:!px-2 tiny:!text-base">
              {T.summary}
            </Button>
            <Button href={CV_URL} className="narrow:!hidden short:!hidden">
              {T.resume}
            </Button>
          </div>
          {found && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <Slots found={found} />
              <p className="text-base leading-tight tiny:hidden short:hidden">{!found.length ? T.hunt : found.length < 5 ? hintOf(found) : T.runs}</p>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
