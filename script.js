// Comportamento do catálogo (o HTML já vem pronto do build; aqui só filtros, notas e menu).
document.addEventListener("DOMContentLoaded", () => {
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
  const header = document.querySelector(".site-header"), toggle = document.getElementById("navToggle");
  if (header && toggle) {
    toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", header.classList.toggle("nav-open")));
    header.querySelectorAll(".main-nav a").forEach(a => a.addEventListener("click", () => header.classList.remove("nav-open")));
  }
  const filters = document.getElementById("filters"), cards = document.querySelectorAll("#productGrid .product-card");
  if (filters) filters.addEventListener("click", e => {
    const b = e.target.closest(".filter-btn"); if (!b) return;
    filters.querySelectorAll(".filter-btn").forEach(x => x.setAttribute("aria-selected", x === b));
    cards.forEach(c => c.hidden = !(b.dataset.familia === "todos" || c.dataset.familia === b.dataset.familia));
  });
  document.querySelectorAll(".pyramid-toggle").forEach(btn => btn.addEventListener("click", () => {
    const open = btn.closest(".product-body").querySelector(".pyramid").classList.toggle("is-open");
    btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Fechar" : "Notas";
  }));
});
