// المناسبات حسب توقيت الرياض وتقويم أم القرى. لتجربة أي مناسبة قبل وقتها أضف ‎?see=ramadan للرابط
const NAMES = ["ramadan", "eid", "founding", "national"];
const parts = (calendar, date) => {
  const f = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, { month: "numeric", day: "numeric", timeZone: "Asia/Riyadh" });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, +x.value]));
  return [p.month, p.day];
};

export function occasionsOf(date) {
  const on = [];
  const [m, d] = parts("gregory", date);
  if (m === 2 && d === 22) on.push("founding");
  if (m === 9 && d === 23) on.push("national");
  try {
    const [hm, hd] = parts("islamic-umalqura", date);
    if (hm === 9) on.push("ramadan");
    if ((hm === 10 && hd <= 3) || (hm === 12 && hd >= 10 && hd <= 13)) on.push("eid");
  } catch {
    // متصفح قديم بدون تقويم هجري
  }
  return on;
}

const wanted = new URLSearchParams(window.location.search).get("see");
const list = NAMES.includes(wanted) ? [wanted] : occasionsOf(new Date());
// يوم التأسيس قد يقع في رمضان، فتجتمع الزينتان والتهنئة لليوم نفسه
export const occasion = list[0] ?? null;
export const lanterns = list.includes("ramadan") || list.includes("eid");
export const cloth = list.find((n) => n === "founding" || n === "national") ?? null;
