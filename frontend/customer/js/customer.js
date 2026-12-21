import { products } from "../../shared/js/products.js";
import { addToCart } from "../../shared/js/cart.js";

const categoriesSection = document.querySelector("#categories");
const bntFilters = document.querySelectorAll(".btnfilter");

bntFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove a classe 'ativo' de todos os botões
    bntFilters.forEach((b) => b.classList.remove("ativo"));
    // Adiciona a classe 'ativo' ao botão clicado
    btn.classList.add("ativo");

    const categoria = btn.dataset.categoria;

    filterProducts(categoria);
  });
});

//Funcão para renderizar os produtos
const renderProducts = (products) => {
  categoriesSection.innerHTML = ""; // Limpa a seção antes de renderizar os produtos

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

//Funcão para filtrar os produtos
const filterProducts = (category) => {
  if (category === "Todos") {
    renderProducts(products);
  } else {
    const filteredProducts = products.filter(
      (product) => product.categoria === category,
    );
    renderProducts(filteredProducts);
  }
};

renderProducts(products);
