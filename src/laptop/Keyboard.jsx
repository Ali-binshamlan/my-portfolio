import { memo, useEffect, useRef } from "react";

const ROWS = [
  ["`", ..."1234567890-=", ["Backspace", 1.7]],
  [["Tab", 1.5], ..."qwertyuiop[]\\"],
  [["CapsLock", 1.8], ..."asdfghjkl;'", ["Enter", 1.9]],
  [["Shift", 2.3], ..."zxcvbnm,./", ["Shift", 2.4]],
  [["Control", 1.3], ["Alt", 1.3], ["Meta", 1.4], [" ", 6.4], ["Meta", 1.4], ["ArrowLeft", 1], ["ArrowUp", 1], ["ArrowDown", 1], ["ArrowRight", 1]],
];
const SHIFTED = { "~": "`", "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };

// سطح اللابتوب: كل حرف يُكتب داخل الشاشة، أو يضغطه الزائر، يضيء مفتاحه هنا
export default memo(function Keyboard() {
  const root = useRef(null);
  useEffect(() => {
    const light = (el, ms) => {
      if (!el) return;
      el.classList.add("hit");
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove("hit"), ms);
    };
    const find = (k) => {
      const key = SHIFTED[k] ?? (k.length === 1 ? k.toLowerCase() : k);
      return [...root.current.querySelectorAll("[data-key]")].find((e) => e.dataset.key === key);
    };
    const onHit = (e) => light(find(e.detail), 90);
    const onPad = () => light(root.current.querySelector(".trackpad"), 140);
    const onKey = (e) => light(find(e.key), 140);
    window.addEventListener("laptop-key", onHit);
    window.addEventListener("laptop-pad", onPad);
    window.addEventListener("pointerdown", onPad);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("laptop-key", onHit);
      window.removeEventListener("laptop-pad", onPad);
      window.removeEventListener("pointerdown", onPad);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="deck" ref={root} aria-hidden>
      <div className="shadow-floor" />
      <div className="deck-plane">
        <div className="keys">
          {ROWS.map((row, i) => (
            <div key={i}>
              {row.map((k, j) => {
                const [name, w] = Array.isArray(k) ? k : [k, 1];
                return (
                  <span key={j} data-key={name} className="key" style={{ flexGrow: w }}>
                    {name.length === 1 ? name : ""}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <div className="trackpad" />
        <div className="deck-lip" />
      </div>
    </div>
  );
});
