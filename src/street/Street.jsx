import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Card from "./Card";
import { visit } from "../analytics";
import { T, works } from "./content";
import { Arrow, Button, Dials, Rip, Sky, Speaker } from "./paper";
import Found from "./Found";
import { occasion } from "./occasion";
import Tour from "./Tour";
import { STAY, TOUR } from "./route-tour";
import { firstOf, isMissing, isSummary, lang, LAST, pathOf, stopOf, stops, summaryPath } from "./route";
import { Details, MapSheet, Summary } from "./Sheets";
import { createSound } from "./sound";
import { loadFound, saveFound, SYMBOLS } from "./symbols";

// تبدأ الحارة نهاراً، ويبقى اختيار الزائر لو بدّل اللغة
const isNight = () => window.sessionStorage.getItem("night") === "1";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Street() {
  const location = useLocation();
  const [first] = useState(() => stopOf(location));
  const [missing] = useState(() => isMissing(location));
  // كل محاولة رسم: من أين تبدأ، وكم مرة انقطعت قبلها
  const [run, setRun] = useState({ start: first, tries: 0 });
  const { start, tries } = run;
  const [progress, setProgress] = useState(0);
  const [shut, setShut] = useState(true);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState(start); // المحطة التي يتجه لها علي
  const [card, setCard] = useState(null);
  const [sheet, setSheet] = useState(() => (isSummary(location) ? { summary: true } : null));
  const [found, setFound] = useState(loadFound);
  const [note, setNote] = useState(false); // ورقة الرموز المخفية
  const kept = useRef(found);
  const [wish, setWish] = useState(null); // محطة طلبها الزائر من ورقة مفتوحة
  const place = useRef(start);
  const canvas = useRef(null);
  const street = useRef(null);
  const [noisy, setNoisy] = useState(false);
  const sound = useRef(null);
  const [night, setNight] = useState(isNight);
  const [fold, setFold] = useState(false);
  const [menu, setMenu] = useState(false);

  // جولة تلقائية: علي يمشي بالزائر على أهم المحطات. أي تنقل من الزائر ينهيها
  const [tour, setTour] = useState(null);
  const goal = useRef(null);
  const mapButton = useRef(null);
  const endTour = useCallback(() => {
    goal.current = null;
    setTour(null);
  }, []);

  const heading = useCallback((i) => {
    if (goal.current !== null && goal.current !== i) {
      goal.current = null;
      setTour(null);
    }
    setAt(i);
    place.current = i;
    window.history.replaceState(window.history.state, "", pathOf(i));
  }, []);
  useEffect(() => {
    const { place, n } = stops[at];
    document.title = sheet?.summary ? `${T.summary} | ${T.name}` : place === "projects" ? `${works[n].title} | ${T.name}` : T.site;
  }, [at, sheet]);
  const show = useCallback((i) => {
    setCard((c) => (i < 0 ? c && { ...c, out: true } : { i, out: false }));
    if (i >= 0) visit(pathOf(i));
  }, []);

  // زر الرجوع في الجوال يغلق الورقة المفتوحة
  const openSheet = useCallback((s) => {
    // الملخص له رابطه الخاص. وورقة تفتح ورقة أخرى تأخذ مكانها
    const url = s.summary ? summaryPath() : pathOf(place.current);
    if (window.history.state?.sheet) window.history.replaceState({ sheet: true }, "", url);
    else {
      if (isSummary(window.location)) window.history.replaceState(null, "", url);
      window.history.pushState({ sheet: true }, "", url);
    }
    if (s.summary) visit(url);
    if (s.details) visit(`${pathOf(s.details)}/details`);
    setSheet(s);
  }, []);
  const closeSheet = useCallback(() => {
    setSheet(null);
    if (window.history.state?.sheet) window.history.back();
    else if (isSummary(window.location)) window.history.replaceState(null, "", pathOf(place.current));
  }, []);
  // إغلاق الورقة والذهاب لمحطة: ننتظر رجوع المتصفح أولاً، وإلا مسح الرابط الجديد
  const leaveTo = useCallback(
    (i) => {
      if (window.history.state?.sheet) window.addEventListener("popstate", () => setWish(i), { once: true });
      else setWish(i);
      closeSheet();
    },
    [closeSheet],
  );
  useEffect(() => {
    // صفحة أعيد تحميلها وفيها ورقة: لم تعد مفتوحة فوق شيء
    if (window.history.state?.sheet) window.history.replaceState(null, "");
    const back = () => setSheet(isSummary(window.location) ? { summary: true } : null);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  // وجد الزائر رمزاً مخفياً
  const onFind = useCallback((k) => {
    if (kept.current.includes(k)) return;
    kept.current = [...kept.current, k];
    saveFound(kept.current);
    setFound(kept.current);
    setNote(true);
    const done = kept.current.length === SYMBOLS.length;
    sound.current?.chime(kept.current.length - 1, done);
    if (done) setTimeout(() => street.current?.celebrate(), 500);
  }, []);
  useEffect(() => {
    if (!note || found.length === SYMBOLS.length) return;
    const t = setTimeout(() => setNote(false), 6000);
    return () => clearTimeout(t);
  }, [note, found]);

  const open = useRef(false);
  useEffect(() => {
    open.current = !!sheet;
    street.current?.pause(!!sheet);
  }, [sheet]);

  useEffect(() => {
    const abort = new AbortController();
    const fail = (e) => {
      if (abort.signal.aborted) return;
      // الجوال يوقف الرسم أحياناً لتوفير الذاكرة: نعيد بناء الحارة من نفس المكان لما يرجع الزائر
      if (!e && tries < 2) {
        abort.abort();
        setShut(true);
        setProgress(0);
        setCard(null);
        const again = () => {
          if (document.hidden) return;
          document.removeEventListener("visibilitychange", again);
          setRun({ start: place.current, tries: tries + 1 });
        };
        document.addEventListener("visibilitychange", again);
        return void setTimeout(again, 700);
      }
      if (e) console.warn("3D scene unavailable:", e);
      setFailed(true);
      setProgress(101);
      setShut(false);
      show(start);
    };
    import("./street")
      .then(({ createStreet }) =>
        createStreet(canvas.current, {
          signal: abort.signal,
          start,
          reduced,
          night: isNight(),
          found: kept.current,
          onFind,
          onProgress: (n) => !abort.signal.aborted && setProgress((o) => Math.max(o, n)),
          onReady: () =>
            setTimeout(() => {
              if (abort.signal.aborted) return;
              setShut(false);
              street.current?.begin();
              setTimeout(() => setProgress(101), 500);
            }, 350),
          onHeading: heading,
          onArrive: show,
          onPage: (closing) => {
            setShut(closing);
            sound.current?.rip();
          },
          onCat: () => sound.current?.meow(),
          onWings: () => sound.current?.wings(),
          onStep: (run) => sound.current?.step(run),
          onOpen: (i) => openSheet({ details: i }),
          onFail: fail,
        }),
      )
      .then((s) => {
        street.current = s;
        s.pause(open.current);
        if (import.meta.env.DEV) window.__street = s;
      })
      .catch(fail);
    return () => {
      abort.abort();
      street.current = null;
    };
  }, [start, tries, heading, show, openSheet, onFind]);

  const cover = useCallback((px) => street.current?.setCover(px), []);
  useEffect(() => {
    street.current?.setNight(night);
    window.sessionStorage.setItem("night", night ? "1" : "0");
  }, [night]);
  useEffect(() => () => sound.current?.close(), []);
  // الصوت مقفل حتى يشغله الزائر
  const toggleSound = () => {
    sound.current ??= createSound();
    sound.current.set(!noisy);
    setNoisy(!noisy);
  };

  const go = useCallback(
    (i) => {
      if (i < 0 || i > LAST) return;
      if (!failed) return street.current?.go(i);
      heading(i);
      show(i);
    },
    [failed, heading, show],
  );

  const ready = progress > 100;
  // الطلب ينتظر حتى تجهز الحارة
  useEffect(() => {
    if (wish === null || !ready || sheet) return;
    go(wish);
    setWish(null);
  }, [wish, ready, sheet, go]);

  const startTour = () => {
    goal.current = TOUR[0];
    setTour({ k: 0, paused: false });
    leaveTo(TOUR[0]);
  };
  // وقف علي عند المحطة وظهرت بطاقتها
  const resting = !!tour && !tour.paused && !sheet && !shut && !!card && !card.out && card.i === TOUR[tour.k];
  useEffect(() => {
    if (!resting) return;
    const t = setTimeout(() => {
      const k = tour.k + 1;
      if (k === TOUR.length) return endTour();
      goal.current = TOUR[k];
      setTour({ k, paused: false });
      go(TOUR[k]);
    }, STAY);
    return () => clearTimeout(t);
  }, [resting, tour, go, endTour]);
  // انتهت الجولة واختفت أزرارها: يرجع التركيز لزر الخريطة
  const touring = !!tour;
  const toured = useRef(false);
  useEffect(() => {
    if (toured.current && !touring && document.activeElement === document.body) mapButton.current?.focus({ preventScroll: true });
    toured.current = touring;
  }, [touring]);
  useEffect(() => {
    if (!ready || sheet) return;
    const abort = new AbortController();
    const on = (type, fn) => window.addEventListener(type, fn, { passive: type !== "keydown", signal: abort.signal });
    let turned = 0;
    const walk = (m) => {
      endTour();
      if (!failed) return street.current?.walk(m);
      if (Date.now() - turned < 700 || Math.abs(m) < 0.1) return;
      turned = Date.now();
      go(at + Math.sign(m));
    };
    on("wheel", (e) => {
      if (e.ctrlKey) return;
      const d = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 32 : 1);
      if (Math.abs(d) > 2) walk(Math.max(-160, Math.min(160, d)) * 0.009);
    });
    on("keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if ((k === " " || k === "Enter") && e.target.closest?.("a,button")) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(k)) go(at + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(k)) go(at - 1);
      else if (k === "Home") go(0);
      else if (k === "End") go(LAST);
      else if (k === "Escape") endTour();
      else return;
      if (k !== "Escape") endTour();
      e.preventDefault();
    });
    let p = null;
    on("touchstart", (e) => (p = [e.touches[0].clientX, e.touches[0].clientY]));
    on("touchmove", (e) => {
      if (!p) return;
      const q = [e.touches[0].clientX, e.touches[0].clientY];
      const dx = p[0] - q[0];
      const dy = p[1] - q[1];
      p = q;
      walk((Math.abs(dy) > Math.abs(dx) ? dy : dx) * 0.024);
    });
    on("touchend", () => (p = null));
    return () => abort.abort();
  }, [ready, sheet, failed, at, go, endTour]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-paper">
      {failed ? (
        <img src={`/street/still-${lang}.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <canvas key={tries} ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
      )}
      <div aria-live="polite" className="pointer-events-none absolute inset-0">
        {card && (
          <Card
            key={`${card.i}`}
            {...card}
            fold={fold}
            setFold={setFold}
            tour={startTour}
            open={(i) => openSheet({ details: i })}
            summary={() => openSheet({ summary: true })}
            onCover={cover}
            note={missing && card.i === first ? T.missing : card.i === 0 && occasion ? T.greet[occasion] : null}
          />
        )}
      </div>
      {ready && tour && <Tour k={tour.k} paused={tour.paused} resting={resting} toggle={() => setTour({ ...tour, paused: !tour.paused })} end={endTour} />}
      {ready && !tour && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 short:bottom-3 short:left-auto short:right-3 short:translate-x-0 short:flex-col">
          <Button onClick={() => go(at - 1)} disabled={at === 0} aria-label={T.prev} seed={41} className="w-12 !px-0">
            <Arrow turn={180} />
          </Button>
          <Button ref={mapButton} onClick={() => openSheet({ map: true })} seed={42}>
            {T.map}
          </Button>
          <Button onClick={() => go(at + 1)} disabled={at === LAST} aria-label={T.next} seed={43} className="w-12 !px-0">
            <Arrow />
          </Button>
        </div>
      )}
      {ready && (
        <div className="absolute left-3 top-3 flex gap-2 narrow:flex-col narrow:items-start rtl:narrow:items-end">
          {/* في الجوال زر واحد يفتح الخيارات، فلا تغطي الأزرار اللوحات */}
          <Button onClick={() => setMenu(!menu)} aria-label={T.options} aria-expanded={menu} seed={47} className="!hidden w-12 !px-0 narrow:!inline-flex">
            <Dials open={menu} />
          </Button>
          <div className={`flex gap-2 narrow:flex-col narrow:items-stretch ${menu ? "" : "narrow:hidden"}`}>
            <Button href={pathOf(at, lang === "ar" ? "en" : "ar")} hrefLang={lang === "ar" ? "en" : "ar"} lang={lang === "ar" ? "en" : "ar"} seed={44}>
              {T.other}
            </Button>
            <Button onClick={toggleSound} aria-label={T.sound} aria-pressed={noisy} seed={45} className="w-12 !px-0 narrow:w-auto narrow:!px-3">
              <Speaker on={noisy} />
              <span className="hidden narrow:inline">{T.sound}</span>
            </Button>
            {!failed && (
              <Button onClick={() => setNight(!night)} aria-label={T.night} aria-pressed={night} seed={46} className="w-12 !px-0 narrow:w-auto narrow:!px-3">
                <Sky night={night} />
                <span className="hidden narrow:inline">{night ? T.day : T.night}</span>
              </Button>
            )}
          </div>
        </div>
      )}
      {ready && !failed && (
        <Found
          found={found}
          open={note}
          setOpen={(on) => {
            setNote(on);
            if (on && found.length === SYMBOLS.length) street.current?.celebrate();
          }}
          onContact={() => {
            setNote(false);
            go(LAST);
          }}
        />
      )}
      {sheet?.map && (
        <MapSheet
          place={stops[at].place}
          go={leaveTo}
          onClose={closeSheet}
          onSummary={() => openSheet({ summary: true })}
          onTour={startTour}
          found={failed ? null : found}
        />
      )}
      {sheet?.summary && <Summary onClose={closeSheet} onDetails={(i) => openSheet({ details: i })} onProjects={() => leaveTo(firstOf("projects"))} />}
      {sheet?.details && <Details i={sheet.details} onClose={closeSheet} />}
      <Rip open={!shut} progress={progress} />
    </main>
  );
}
