import { useEffect, useRef } from "react";
import { T } from "./content";
import { Button, Play } from "./paper";
import { STAY, TOUR } from "./route-tour";

// شريط الجولة مكان أزرار التنقل: إيقاف، وتقدّم، وإنهاء
export default function Tour({ k, paused, resting, toggle, end }) {
  const first = useRef(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  return (
    <div
      role="group"
      aria-label={T.touring}
      className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap short:left-auto short:right-3 short:translate-x-0 short:flex-col short:items-stretch short:gap-2"
    >
      <Button ref={first} onClick={toggle} aria-label={paused ? T.goOn : T.pause} seed={91} className="w-12 !px-0 short:w-auto">
        <Play on={!paused} />
      </Button>
      <span aria-hidden className="flex gap-1.5 bg-paper px-1.5 py-2 short:justify-center">
        {TOUR.map((stop, n) => (
          <span key={stop} className="h-2.5 w-5 overflow-hidden border-2 border-ink narrow:w-4 short:w-2.5">
            {n < k && <span className="block h-full bg-pen" />}
            {n === k && resting && <span className="tour-fill block h-full bg-pen" style={{ animationDuration: `${STAY}ms` }} />}
          </span>
        ))}
      </span>
      <Button onClick={end} seed={92}>
        {T.endTour}
      </Button>
    </div>
  );
}
