import { inject, pageview } from "@vercel/analytics";

// يعمل بعد تفعيل Web Analytics من لوحة Vercel. بدون كوكيز
const live = import.meta.env.PROD && window.location.hostname !== "localhost";
if (live) inject({ mode: "production", disableAutoTrack: true });

let last = "";
export function visit(path) {
  if (!live || path === last) return;
  last = path;
  pageview({ path, route: path });
}
