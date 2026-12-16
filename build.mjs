// Gera o site estático em dist/ a partir de data/*.json e src/index.html.  Uso: node build.mjs
import fs from "node:fs";
const site = JSON.parse(fs.readFileSync("data/site.json", "utf8"));
const { familias: F, produtos: P } = JSON.parse(fs.readFileSync("data/products.json", "utf8"));
const tpl = fs.readFileSync("src/index.html", "utf8");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const promo = p => typeof p.precoPromo === "number" && p.precoPromo < p.preco;
const wa = t => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(t)}`;
const waProd = p => wa(`Olá! Tenho interesse no perfume "${p.nome}" do catálogo.`);
const BOTTLE = `<svg class="bottle-icon" viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="42" y="14" width="36" height="28" rx="6" fill="currentColor" opacity="0.9"/><rect x="50" y="38" width="20" height="34" fill="currentColor" opacity="0.7"/><rect x="30" y="68" width="60" height="134" rx="14" fill="currentColor" opacity="0.55"/><rect x="30" y="68" width="60" height="134" rx="14" fill="none" stroke="currentColor" stroke-width="2" opacity="0.9"/></svg>`;
const src = i => (/^https?:/.test(i) ? i : "/" + i.replace(/^\//, ""));
const configureLinks = html => html
  .replaceAll("<!--WHATSAPP_URL-->", esc(`https://wa.me/${site.whatsapp}`))
  .replaceAll("<!--INSTAGRAM_URL-->", esc(site.instagram));
const visual = p => p.imagem ? `<img src="${esc(src(p.imagem))}" alt="Frasco do perfume ${esc(p.nome)}" width="800" height="800" loading="lazy">` : BOTTLE;
const selo = p => p.novo ? `<span class="product-badge">Novo</span>` : promo(p) ? `<span class="product-badge">Oferta</span>` : "";
const precoHtml = p => promo(p) ? `<span class="price-old">${brl(p.preco)}</span>${brl(p.precoPromo)}` : brl(p.preco);
const url = p => `/perfumes/${p.slug}/`;
const niveis = p => [["Topo", p.notas.topo], ["Coração", p.notas.coracao], ["Fundo", p.notas.fundo]]
  .map(([l, t]) => `<div class="pyramid-level"><span class="pyramid-bar"></span><span class="pyramid-text"><span class="pyramid-label">${l}</span>${esc(t)}</span></div>`).join("");

const card = p => `
<article class="product-card" style="--fam-color: var(--fam-${p.familia})" data-familia="${p.familia}">
  <div class="product-visual">${selo(p)}${visual(p)}</div>
  <div class="product-body">
    <p class="product-family">${F[p.familia]}</p>
    <h3 class="product-name"><a href="${url(p)}">${esc(p.nome)}</a></h3>
    <p class="product-size">${esc(p.tamanho)}</p>
    <p class="product-desc">${esc(p.descricao)}</p>
    <div class="product-footer"><p class="product-price">${precoHtml(p)}</p><button class="pyramid-toggle" aria-expanded="false">Notas</button></div>
    <div class="pyramid"><div class="pyramid-inner"><div class="pyramid-levels">${niveis(p)}</div>
      <a class="wa-btn" href="${waProd(p)}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div></div>
  </div>
</article>`;

const promoCard = p => `<a class="promo-card" href="${url(p)}"><span class="promo-badge">Oferta</span><p class="promo-family">${F[p.familia]}</p><h3>${esc(p.nome)}</h3><div class="promo-prices"><span class="price-old">${brl(p.preco)}</span><span class="price-new">${brl(p.precoPromo)}</span></div></a>`;
const filtros = ["todos", ...Object.keys(F)].map(k => `<button class="filter-btn" role="tab" data-familia="${k}" aria-selected="${k === "todos"}">${k === "todos" ? "Todos" : F[k]}</button>`).join("");

const seo = ({ title, desc, path, type = "website", ld }) => `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site.url}${path}">
<meta property="og:type" content="${type}"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="${site.nome}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${site.url}${path}">
<meta name="twitter:card" content="summary"><meta name="theme-color" content="#1a1816">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;

const header = configureLinks(tpl.match(/<header[\s\S]*?<\/header>/)[0]);
const footer = configureLinks(tpl.match(/<footer[\s\S]*?<\/footer>/)[0]);
const head = tpl.split("</head>")[0], script = `<script src="/script.js" defer></script>`;
fs.rmSync("dist", { recursive: true, force: true });
const write = (f, c) => { fs.mkdirSync("dist/" + f.replace(/[^/]*$/, ""), { recursive: true }); fs.writeFileSync("dist/" + f, c); };

// Home
write("index.html", configureLinks(tpl)
  .replace("<!--SEO-->", seo({ title: "Perfume Singular — Catálogo de Perfumes por Família Olfativa", path: "/",
    desc: "Catálogo de perfumes por família olfativa: cítricos, florais, amadeirados, doces e frescos. Veja as notas de cada fragrância e peça pelo WhatsApp.",
    ld: { "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", name: site.nome, url: site.url, logo: site.url + "/images/logo.svg", sameAs: [site.instagram] },
      { "@type": "WebSite", name: site.nome, url: site.url, inLanguage: "pt-BR" }] } }))
  .replace("<!--PROMOS-->", P.filter(promo).map(promoCard).join("") || `<p class="empty-state">Sem promoções ativas no momento.</p>`)
  .replace("<!--FILTROS-->", filtros).replace("<!--GRID-->", P.map(card).join("")));

// Uma página por perfume
for (const p of P) {
  const rel = P.filter(q => q.familia === p.familia && q !== p);
  const desc = `${p.nome} (${p.tamanho}), perfume ${F[p.familia].toLowerCase()}. ${p.descricao} Notas: ${p.notas.topo}; ${p.notas.coracao}; ${p.notas.fundo}.`;
  const body = `<body>${header.replace(/href="#/g, 'href="/#')}
<main class="produto" style="--fam-color: var(--fam-${p.familia})">
  <nav class="crumbs" aria-label="Você está em"><a href="/">Início</a> / <a href="/#catalogo">Catálogo</a> / ${esc(p.nome)}</nav>
  <div class="produto-grid">
    <div class="product-visual">${selo(p)}${visual(p)}</div>
    <div class="produto-info">
      <p class="product-family">${F[p.familia]}</p><h1>${esc(p.nome)}</h1><p class="product-size">${esc(p.tamanho)}</p>
      <p class="produto-desc">${esc(p.descricao)}</p><p class="product-price">${precoHtml(p)}</p>
      <div class="pyramid is-open"><div class="pyramid-inner"><div class="pyramid-levels">${niveis(p)}</div></div></div>
      <a class="wa-btn" href="${waProd(p)}" target="_blank" rel="noopener">Pedir no WhatsApp</a>
    </div>
  </div>
  ${rel.length ? `<section class="produto-rel"><h2>Mais ${F[p.familia].toLowerCase()}</h2><ul>${rel.map(q => `<li><a href="${url(q)}">${esc(q.nome)}</a> — ${brl(promo(q) ? q.precoPromo : q.preco)}</li>`).join("")}</ul></section>` : ""}
</main>${footer.replace(/href="#/g, 'href="/#')}${script}</body></html>`;
  write(`perfumes/${p.slug}/index.html`, head.replace("<!--SEO-->", seo({ title: `${p.nome} ${p.tamanho} — Perfume ${F[p.familia]} | ${site.nome}`, desc, path: url(p), type: "product",
    ld: { "@context": "https://schema.org", "@type": "Product", name: p.nome, description: desc, category: F[p.familia],
      ...(p.imagem && { image: new URL(src(p.imagem), site.url).href }),
      offers: { "@type": "Offer", priceCurrency: "BRL", price: (promo(p) ? p.precoPromo : p.preco).toFixed(2), url: site.url + url(p) } } })) + "</head>" + body);
}

// sitemap, robots, estáticos
const d = new Date().toISOString().slice(0, 10);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...P.map(url)].map(u => `<url><loc>${site.url}${u}</loc><lastmod>${d}</lastmod></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
for (const f of ["style.css", "script.js", "CNAME", "images"]) if (fs.existsSync(f)) fs.cpSync(f, "dist/" + f, { recursive: true });
console.log(`OK: ${P.length} produtos → dist/ (${P.length + 1} páginas)`);
