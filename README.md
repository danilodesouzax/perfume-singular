# Perfume Singular — Catálogo

Site estático gerado por `build.mjs` (Node 18+, sem dependências). Cada perfume ganha uma página própria para o Google.

## Editar conteúdo
- `data/products.json` — famílias e perfumes (nome, preço, `precoPromo`, notas, `imagem`). O `slug` vira a URL em `/perfumes/<slug>/`.
- `data/site.json` — nome, domínio, WhatsApp (DDI+DDD, só dígitos) e Instagram.
- Fotos: coloque em `images/products/` (quadradas, ~800×800, WebP/JPG) e preencha `imagem`. Sem foto, aparece o frasco padrão.

## Rodar local
```
node build.mjs
npx serve dist
```

## Publicar
Settings → Pages → Source: **GitHub Actions**. A cada push na `main`, o workflow roda o build e publica `dist/` (inclui `sitemap.xml`, `robots.txt` e o `CNAME`).
