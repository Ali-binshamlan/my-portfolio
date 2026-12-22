// بعد البناء: صفحة HTML لكل مشروع بلغتين، بعنوانها وصورتها ونصها، مع خريطة الموقع لمحركات البحث
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const SITE = "https://ali-shamlan.vercel.app";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const list = (items) => (items?.length ? `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
// الروابط خارج ترتيب لوحة المفاتيح، لأن النص غير ظاهر على الشاشة
const link = (href, text) => `<a tabindex="-1" href="${esc(href)}">${esc(text)}</a>`;

// النصوص نفسها المستخدمة في الموقع، حتى لا تختلف الصفحتان
async function content() {
  const vite = await createServer({
    configFile: false,
    logLevel: "error",
    appType: "custom",
    cacheDir: "node_modules/.vite-pages",
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  });
  const before = globalThis.window;
  try {
    const out = {};
    for (const lang of ["en", "ar"]) {
      globalThis.window = { location: { pathname: lang === "ar" ? "/ar" : "/" } };
      vite.moduleGraph.invalidateAll();
      const { T, works, HREFS, CV_URL } = await vite.ssrLoadModule("/src/street/content.js");
      out[lang] = { T, works, HREFS, CV_URL };
    }
    return out;
  } finally {
    globalThis.window = before;
    await vite.close();
  }
}

function home({ T, works, HREFS, CV_URL }, root) {
  return `<h1>${esc(T.name)}</h1><p>${esc(T.role)}</p><p>${esc(T.about)}</p><p>${link(CV_URL, T.resume)}</p>
<h2>${esc(T.places.experience)}</h2>${T.years.map((y) => `<h3>${esc(y.title)}</h3><p>${esc(y.when)}</p><p>${esc(y.body)}</p>`).join("")}
<h2>${esc(T.places.projects)}</h2><ul>${works.map((p) => `<li>${link(`${root}/projects/${p.id}`, p.title)}: ${esc(p.description)}</li>`).join("")}</ul>
<h2>${esc(T.places.skills)}</h2><p>${esc(T.skills)}</p>
<h2>${esc(T.places.contact)}</h2><ul>${HREFS.map((h, i) => `<li>${link(h, T.links[i])}</li>`).join("")}</ul>`;
}

function summary({ T, works, HREFS, CV_URL }, root) {
  const [freelance, degree, office] = T.years;
  return `<h1>${esc(T.name)}</h1><p>${esc(T.role)}</p><p>${esc(T.pitch)}</p><p>${link(CV_URL, T.resume)}</p><ul>${HREFS.map((h, i) => `<li>${link(h, T.links[i])}</li>`).join("")}</ul>
<h2>${esc(T.places.experience)}</h2>${[office, freelance, degree].map((y) => `<h3>${esc(y.title)}</h3><p>${esc(y.when)}</p>`).join("")}
<h2>${esc(T.topProjects)}</h2><ul>${works
    .slice(0, 3)
    .map((p) => `<li>${link(`${root}/projects/${p.id}`, p.title)}: ${esc(p.description)}</li>`)
    .join("")}</ul>
<h2>${esc(T.places.skills)}</h2><p>${esc(T.skills)}</p>`;
}

function project({ T }, p, root) {
  const goal = p.goal ? `<h2>${esc(T.goal)}</h2><p>${esc(p.goal)}</p>` : "";
  return `<h1>${esc(p.title)}</h1><p>${esc(p.category)}</p><p>${esc(p.description)}</p>${goal}
<h2>${esc(T.builtWith)}</h2><p>${esc(p.technologies.join(T.comma))}</p>
<h2>${esc(T.features)}</h2>${list(p.keyFeatures)}<h2>${esc(T.challenges)}</h2>${list(p.challenges)}
<p>${p.demo ? link(p.demo, T.live) : ""} ${link(root || "/", T.name)}</p>`;
}

export const pages = () => ({
  name: "pages",
  apply: "build",
  enforce: "post",
  async closeBundle() {
    const data = await content();
    const urls = [];
    for (const lang of ["en", "ar"]) {
      const file = lang === "ar" ? "dist/ar.html" : "dist/index.html";
      const base = await readFile(file, "utf8");
      const root = lang === "ar" ? "/ar" : "";
      const person = {
        "@type": "Person",
        name: data[lang].T.name,
        jobTitle: "Software Engineer",
        url: SITE,
        sameAs: data[lang].HREFS.slice(2),
      };
      const build = (path, text, ld, meta) => {
        const url = SITE + (root + path || "/");
        let html = base;
        const swap = (find, to) => {
          if (!find.test(html)) throw new Error(`pages: ${find} not found in ${file}`);
          html = html.replace(find, () => to);
        };
        if (meta) {
          swap(/<title>.*?<\/title>/s, `<title>${esc(meta.title)}</title>`);
          swap(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`);
          for (const [k, v] of Object.entries({
            url,
            title: meta.title,
            description: meta.description,
            image: `${SITE}${meta.image}`,
            "image:alt": meta.title,
          }))
            swap(new RegExp(`<meta property="og:${k}"[^>]*>`), `<meta property="og:${k}" content="${esc(v)}" />`);
          for (const l of ["en", "ar"])
            swap(
              new RegExp(`<link rel="alternate" hreflang="${l}"[^>]*>`),
              `<link rel="alternate" hreflang="${l}" href="${SITE}${l === "ar" ? "/ar" : ""}${path}" />`,
            );
        }
        const json = JSON.stringify({ "@context": "https://schema.org", ...ld }).replace(/</g, "\\u003c");
        swap(/<\/head>/, `  <link rel="canonical" href="${url}" />\n    <script type="application/ld+json">${json}</script>\n  </head>`);
        swap(/<\/body>/, `  <section id="text" class="sr-only">${text}</section>\n  </body>`);
        return html;
      };
      for (const p of data[lang].works) {
        const path = `/projects/${p.id}`;
        const image = `/street/share/${p.id}-${lang}.jpg`;
        const ld = {
          "@type": "CreativeWork",
          name: p.title,
          description: p.description,
          url: p.demo || `${SITE}${root}${path}`,
          image: SITE + image,
          author: person,
        };
        const meta = { title: `${p.title} | ${data[lang].T.name}`, description: p.description, image };
        await mkdir(`dist${root}${path}`, { recursive: true });
        await writeFile(`dist${root}${path}/index.html`, build(path, project(data[lang], p, root), ld, meta));
        if (lang === "en") urls.push(path);
      }
      const { T } = data[lang];
      const brief = { title: `${T.summary} | ${T.name}`, description: T.pitch, image: `/street/share-${lang}.jpg` };
      await mkdir(`dist${root}/summary`, { recursive: true });
      await writeFile(`dist${root}/summary/index.html`, build("/summary", summary(data[lang], root), person, brief));
      if (lang === "en") urls.push("/summary");
      await writeFile(file, build("", home(data[lang], root), person));
    }
    const alt = (path) =>
      ["en", "ar"]
        .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${l === "ar" ? "/ar" : ""}${path || (l === "ar" ? "" : "/")}"/>`)
        .join("");
    const map = ["", ...urls].flatMap((path) => [path || "/", `/ar${path}`].map((loc) => `<url><loc>${SITE}${loc}</loc>${alt(path)}</url>`));
    await writeFile(
      "dist/sitemap.xml",
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${map.join("\n")}\n</urlset>\n`,
    );
    await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  },
});
