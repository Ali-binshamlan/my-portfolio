import { useEffect, useMemo, useState } from "react";
import { reducedMotion, useOS } from "../system";

const groups = {
  languages: ["JavaScript", "TypeScript", "HTML5", "CSS3"],
  frameworks: ["Next.js", "React.js", "Tailwind CSS", "Bootstrap 5", "Redux"],
  apisAndTools: ["REST APIs", "Axios", "Git", "GitHub", "VS Code"],
  workflow: ["CI/CD", "Agile", "Scrum"],
  strengths: ["Responsive Web Design", "Performance Optimization", "REST API Integration", "Clean Code"],
  softSkills: ["Communication", "Problem Solving", "Teamwork", "Time Management", "Flexibility"],
};
const KW = "#8a3b6a", PROP = "#1f6f8b", STR = "#17694f", TXT = "#1c2b2d";

const lines = [
  [["export const ", KW], ["ali", TXT], [" = {", TXT]],
  ...Object.entries(groups).map(([k, v]) => [["  ", TXT], [k, PROP], [": [", TXT], ...v.flatMap((s, i) => [[`"${s}"`, STR], [i < v.length - 1 ? ", " : "", TXT]]), ["],", TXT]]),
  [["};", TXT]],
];
const flat = lines.map((l) => l.map(([t]) => t).join("")).join("\n");

// ملف يُكتب أمام الزائر، والمفاتيح تضيء مع الكتابة. ضغطة واحدة تُكمله
export default function Code() {
  const { pressKey } = useOS();
  const [n, setN] = useState(() => (reducedMotion() ? flat.length : 0));
  const done = n >= flat.length;

  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => {
      const c = flat[n];
      if (c) pressKey(c === "\n" ? "Enter" : c);
      setN((v) => v + 3);
    }, n === 0 ? 600 : 26);
    return () => clearTimeout(id);
  }, [n, done, pressKey]);

  const starts = useMemo(() => {
    let s = 0;
    return lines.map((l) => {
      const at = s;
      s += l.reduce((m, [t]) => m + t.length, 0) + 1;
      return at;
    });
  }, []);

  return (
    <div className="thin-scroll flex-1 min-h-0 overflow-y-auto py-4 md:py-8 pr-4 md:pr-8" onClick={() => setN(flat.length)}>
      <h2 className="sr-only">Skills</h2>
      <p className="sr-only">
        {Object.values(groups)
          .map((g) => g.join(", "))
          .join(". ")}
      </p>
      <ol aria-hidden className="font-mono text-[0.86rem] md:text-[1.18rem] leading-[1.75] md:leading-[1.8]">
        {lines.map((line, i) => {
          let left = n - starts[i];
          const here = left >= 0 && (n < (starts[i + 1] ?? Infinity) || i === lines.length - 1);
          return (
            <li key={i} className="grid grid-cols-[2.4rem_1fr] md:grid-cols-[4rem_1fr] mb-1 md:mb-2">
              <span className="text-right pr-3 md:pr-6 text-ink/45 select-none">{i + 1}</span>
              <code className="whitespace-pre-wrap pl-[2ch] -indent-[2ch] md:pl-[4ch] md:-indent-[4ch]">
                {line.map(([t, color], k) => {
                  const s = left > 0 ? t.slice(0, left) : "";
                  left -= t.length;
                  return s ? (
                    <span key={k} style={{ color }}>
                      {s}
                    </span>
                  ) : null;
                })}
                {here && <span className="caret" />}
              </code>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
