# Perfume Singular — Catálogo

Site estático preparado por `build.mjs` (Node 18+, sem dependências). O script copia as páginas atuais para `dist/`, que é o conteúdo publicado.

## Editar conteúdo
- `index.html` — página inicial e cartões do catálogo.
- `perfumes/<slug>/index.html` — página individual de cada perfume.
- `images/products/` — imagens usadas pelas páginas; atualize os caminhos nos HTMLs ao trocar fotos.
- `style.css` e `script.js` — aparência e interações do site.
- `CNAME` — domínio personalizado.

Os arquivos em `data/` não são usados pelo build atual; edite as páginas HTML acima para alterar o catálogo publicado.

## Rodar local
```
node build.mjs
npx serve dist
```

## Publicar
Em Settings → Pages, selecione **GitHub Actions** como fonte. A cada push na `main`, o workflow prepara e publica `dist/`.
