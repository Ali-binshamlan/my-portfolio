import { T } from "./content";
import { firstOf, LAST, stops } from "./route";

// خمسة رموز ضاعت من كود علي في الحارة. لكل رمز محطة، ومكان للشاشة العريضة وآخر للطولية:
// [س، الارتفاع، كم متراً بعد المحطة]
const work = firstOf("projects") + 4;
export const SYMBOLS = [
  { mark: "</>", stop: 0, wide: [2.3, 1.5, 1.95], tall: [-2.2, 1.27, 6.8] },
  { mark: "{ }", stop: firstOf("experience") + 1, wide: [-2.3, 1.62, 3.3], tall: [0.45, 0.24, 3.4] },
  { mark: "=>", stop: work, wide: [1.72, 3.05, 2.2], tall: [1.2, 3.1, 2.2], string: true },
  { mark: "( )", stop: firstOf("skills"), wide: [6.9, 0.3, 8.5], tall: [-1.75, 0.24, 5] },
  { mark: ";", stop: LAST, wide: [3.1, 0.24, 2.6], tall: [1.02, 0.22, 1.9] },
];
const placeOf = (k) => stops[SYMBOLS[k].stop].place;

// أين يبحث الزائر عن الباقي
export const hintOf = (found) => {
  const places = [
    ...new Set(
      SYMBOLS.map((_, k) => k)
        .filter((k) => !found.includes(k))
        .map(placeOf),
    ),
  ];
  return T.lookIn(places.map((p) => T.places[p]).join(T.comma));
};

const KEY = "symbols";
export const loadFound = () => {
  try {
    const list = JSON.parse(window.localStorage.getItem(KEY));
    return Array.isArray(list) ? SYMBOLS.map((_, k) => k).filter((k) => list.includes(k)) : [];
  } catch {
    return [];
  }
};
export const saveFound = (list) => {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // التخزين مقفل في التصفح الخاص: تبقى اللعبة لهذه الزيارة فقط
  }
};
