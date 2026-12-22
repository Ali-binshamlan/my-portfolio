import { T } from "./content";
import { Button, Outline } from "./paper";
import { hintOf, SYMBOLS } from "./symbols";

const ALL = SYMBOLS.length;

// خمس خانات: الرمز الموجود يظهر، والناقص فراغ
export function Slots({ found, className = "" }) {
  return (
    <ul dir="ltr" aria-label={T.found(found.length, ALL)} className={`flex gap-1.5 short:gap-1 ${className}`}>
      {SYMBOLS.map(({ mark }, k) => (
        <li
          key={mark}
          aria-hidden
          className={`grid h-8 w-10 short:w-8 short:text-sm place-items-center border-2 font-mono text-base font-bold leading-none whitespace-nowrap ${found.includes(k) ? "border-ink bg-sun" : "border-dashed border-ink/45"}`}
        >
          {found.includes(k) ? mark.replace(" ", "") : ""}
        </li>
      ))}
    </ul>
  );
}

// ورقة صغيرة أعلى الشاشة: العدد دائماً، والتفاصيل لما يجد الزائر رمزاً أو يضغط عليها
export default function Found({ found, open, setOpen, onContact }) {
  const done = found.length === ALL;
  return (
    <>
      {found.length > 0 && (
        <Button onClick={() => setOpen(!open)} aria-expanded={open} seed={48} className="!absolute right-3 top-3">
          <span className="sr-only">{T.symbols} </span>
          <span dir="ltr" className="tabular-nums">
            {found.length}/{ALL}
          </span>
          <span aria-hidden dir="ltr" className="font-mono text-base font-bold">
            {"</>"}
          </span>
        </Button>
      )}
      <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-[4.25rem] flex justify-center px-3 short:top-3">
        {open && (
          <div key={found.length} className="card-in pointer-events-auto relative w-fit max-w-[min(25rem,100%)] px-5 py-4 short:max-w-[21rem] short:py-3">
            <Outline seed={61} fill={done ? "var(--color-sun)" : undefined} />
            <div className="relative">
              <p className="font-sign text-2xl leading-tight text-balance">{done ? T.runs : T.foundOne}</p>
              <Slots found={found} className="mt-2.5" />
              <p className="mt-2.5 leading-snug text-pretty">{done ? T.runsBody : hintOf(found)}</p>
              {done && (
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <Button main onClick={onContact} seed={62}>
                    {T.talk}
                  </Button>
                  <Button onClick={() => setOpen(false)} seed={63}>
                    {T.close}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
