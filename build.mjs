// Сборка сайта «Тактиль Кубань»: node build.mjs [--domain ваш-домен.ru]
// Весь текст правится в src/site.html, страницы с отдельными адресами собираются из него.
import fs from "node:fs";
const i = process.argv.indexOf("--domain"); if (i > 0) { const d = process.argv[i + 1]; if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d || "")) throw new Error("Укажите домен: --domain example.ru"); fs.writeFileSync("CNAME", d + "\n"); }
const BASE = fs.existsSync("CNAME") ? `https://${fs.readFileSync("CNAME", "utf8").trim()}/` : "https://titkinmisha1994-rgb.github.io/taktil-kuban/";
const src = fs.readFileSync("src/site.html", "utf8");
const json = (n) => { const a = src.indexOf(`window.${n}=`) + n.length + 8, o = src[a], c = o === "{" ? "}" : "]"; let d = 0, q = false; for (let k = a; ; k++) { const x = src[k]; if (q) { if (x === "\\") k++; else if (x === '"') q = false; } else if (x === '"') q = true; else if (x === o) d++; else if (x === c && !--d) return JSON.parse(src.slice(a, k + 1)); } };
const IM = json("IMGS"), TITLES = json("TITLES"), CAT = json("CATROUTES"), ART = json("ARTROUTES");
const css = src.match(/<style>([\s\S]*?)<\/style>/)[1], T = {}; for (const m of src.matchAll(/<template data-route="([^"]*)">([\s\S]*?)<\/template>/g)) T[m[1]] = m[2];
const shell = src.slice(src.indexOf("<body"), src.indexOf("<template data-route")).replace('data-mode="bundle"', 'data-mode="pages"');
const js = src.slice(src.lastIndexOf("<script>") + 8, src.lastIndexOf("</script>")).replace(/window\.IMGS=\{[^}]*\};?/, "");
fs.writeFileSync("style.css", css); fs.writeFileSync("app.js", js);
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/ ([.,;:!?])/g, "$1").trim(), attr = (s) => s.replace(/"/g, "&quot;");
const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[\s,;:—–-]+$/, "") + "…");
const org = { "@context": "https://schema.org", "@type": "LocalBusiness", name: "Тактиль Кубань", url: BASE, image: BASE + IM.IMG0, telephone: "+7 918 931-28-22", email: "Taktilka@mail.ru", openingHours: "Mo-Fr 09:00-18:00", address: { "@type": "PostalAddress", addressLocality: "Краснодар", addressCountry: "RU" } };
const h1 = (r) => text((T[r].match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || TITLES[r]);
for (const r of Object.keys(T)) {
  const R = r ? "../" : "./", url = BASE + (r ? r + "/" : ""), title = TITLES[r]; if (!title) throw new Error("нет заголовка: " + r);
  const lead = (T[r].match(/<p class="lead[^"]*"[^>]*>([\s\S]*?)<\/p>/) || T[r].match(/<p>([\s\S]{60,}?)<\/p>/) || [])[1], desc = cut(text(lead || title), 175), img = (T[r].match(/@(IMG\d+)@/) || [])[1];
  const sect = CAT.includes(r) ? "produkciya" : ART.includes(r) ? "stati" : r, up = sect !== r ? sect : null;
  const ld = [org]; if (r) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["", "Главная"], ...(up ? [[up, h1(up)]] : []), [r, h1(r)]].map(([u, n], k) => ({ "@type": "ListItem", position: k + 1, name: n, item: BASE + (u ? u + "/" : "") })) });
  if (ART.includes(r)) ld.push({ "@context": "https://schema.org", "@type": "Article", headline: h1(r), description: desc, image: BASE + IM[img || "IMG0"], author: { "@type": "Organization", name: "Тактиль Кубань" }, mainEntityOfPage: url });
  let body = shell.replace('<main id="main"></main>', () => `<main id="main">${T[r]}</main>`);
  body = body.replace(/@(IMG\d+)@/g, (_, k) => { if (!IM[k]) throw new Error("нет картинки " + k); return R + IM[k]; }).replace(/href="#\/([^"]*)"/g, (_, x) => { if (!(x in T)) throw new Error(`битая ссылка #/${x} на ${r}`); return `href="${R}${x ? x + "/" : ""}"`; });
  if (sect) body = body.replace(/<nav class="m?menu"[\s\S]*?<\/nav>/g, (n) => n.replace(`href="${R}${sect}/"`, `class="on" href="${R}${sect}/"${sect === r ? ' aria-current="page"' : ""}`));
  const old = r ? "" : `<script>/* старые ссылки вида #/prajs */(function(){var m=location.hash.match(/^#\\/([a-z0-9-]+)/);if(m)location.replace(m[1]+"/")})()</script>`;
  const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>${old}
<meta name="description" content="${attr(desc)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="${ART.includes(r) ? "article" : "website"}"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Тактиль Кубань"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE + IM[img || "IMG0"]}">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="${R}style.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("")}</head>${body}<script src="${R}app.js"></script></body></html>`;
  if (/@IMG|#\//.test(html.replace(old, ""))) throw new Error("остался старый адрес: " + r);
  if (r) fs.mkdirSync(r, { recursive: true }); fs.writeFileSync(r ? r + "/index.html" : "index.html", html);
}
fs.writeFileSync("favicon.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#F9E500"/><g fill="#151515"><circle cx="23" cy="16" r="6"/><circle cx="41" cy="16" r="6" opacity=".15"/><circle cx="23" cy="32" r="6"/><circle cx="41" cy="32" r="6"/><circle cx="23" cy="48" r="6" opacity=".15"/><circle cx="41" cy="48" r="6"/></g></svg>');
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(T).map((r) => `<url><loc>${BASE}${r ? r + "/" : ""}</loc></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`); fs.writeFileSync(".nojekyll", "");
const home = new URL(BASE).pathname; fs.writeFileSync("404.html", `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Страница не найдена — Тактиль Кубань</title><link rel="stylesheet" href="${home}style.css"><div class="wrap" style="padding-top:80px"><h1>Такой страницы нет</h1><p style="margin:20px 0"><a class="btn dark" href="${home}">На главную</a></p></div></html>`);
console.log("Страниц:", Object.keys(T).length, BASE);
