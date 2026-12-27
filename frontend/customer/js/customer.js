import { getProducts } from "../../shared/js/products.js";
import { addToCart } from "../../shared/js/cart.js";

const categoriesSection = document.querySelector("#categories");
const bntFilters = document.querySelectorAll(".btnfilter");

let products = [];

bntFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    bntFilters.forEach((b) => b.classList.remove("ativo"));
    btn.classList.add("ativo");

    const categoria = btn.dataset.categoria;
    filterProducts(categoria);
  });
});

const renderProducts = (products) => {
  categoriesSection.innerHTML = "";

  if (products.length === 0) {
    categoriesSection.innerHTML = "<p>Nenhum produto encontrado.</p>";
    return;
  }

  products.forEach((p) => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-card");
    productCard.setAttribute("data-categoria", p.categoria);

    productCard.innerHTML = `
      <div class="img-container">
        <img src="${p.imagemUrl}" alt="${p.nome}" />
        <span class="badge">${p.categoria}</span>
      </div>
      
      <div class="card-info">
        <h3>${p.nome}</h3>
        
        <div class="card-footer">
          <span class="preco">${p.preco} Kz</span>
          <button class="btn-add">+</button>
        </div>
      </div>
    `;

    productCard.querySelector(".btn-add").addEventListener("click", () => {
      addToCart(p);
    });

    categoriesSection.appendChild(productCard);
  });
};

const filterProducts = (category) => {
  const base =
    category === "Todos"
      ? products
      : products.filter((product) => product.categoria === category);

  const limited = base.slice(0, 8);
  renderProducts(limited);
};

document.addEventListener("DOMContentLoaded", async () => {
  try {
    products = await getProducts();
    filterProducts("Todos");
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    categoriesSection.innerHTML = "<p>Erro ao carregar o menu. Tente novamente.</p>";
  }
});