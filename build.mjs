// Prepara em dist/ as páginas estáticas do catálogo. Uso: node build.mjs
import fs from "node:fs";

const files = ["index.html", "style.css", "script.js", "CNAME", "robots.txt", "sitemap.xml", "images", "perfumes"];
for (const file of files) {
  if (!fs.existsSync(file)) throw new Error(`Arquivo obrigatório ausente: ${file}`);
}

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist", { recursive: true });
for (const file of files) fs.cpSync(file, `dist/${file}`, { recursive: true });

const sitemapPath = "dist/sitemap.xml";
const date = new Date().toISOString().slice(0, 10);
const sitemap = fs.readFileSync(sitemapPath, "utf8")
  .replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${date}</lastmod>`);
fs.writeFileSync(sitemapPath, sitemap);

const productCount = fs.readdirSync("dist/perfumes", { withFileTypes: true })
  .filter(entry => entry.isDirectory() && fs.existsSync(`dist/perfumes/${entry.name}/index.html`))
  .length;
console.log(`OK: catálogo preparado em dist/ (${productCount} páginas de produto).`);
