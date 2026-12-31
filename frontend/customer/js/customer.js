import { getProducts } from "../../shared/js/products.js";
import { addToCart } from "../../shared/js/cart.js";
import { showProductDetails } from "../../shared/js/product-details.js";
import { mountCustomerFooter } from "../../shared/js/customer-footer.js";
import {
  showTableVerificationError,
  startCurrentTableSessionCheck,
  verifyCurrentTable,
} from "./customer-session.js";

const categoriesSection = document.querySelector("#categories");
const bntFilters = document.querySelectorAll(".btnfilter");
let hasCurrentTable = false;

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

    const imageContainer = document.createElement("div");
    imageContainer.className = "img-container";
    const image = document.createElement("img");
    image.src = p.imagemUrl || "";
    image.alt = p.nome;
    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge";
    categoryBadge.textContent = p.categoria;
    imageContainer.append(image, categoryBadge);

    const cardInfo = document.createElement("div");
    cardInfo.className = "card-info";
    const name = document.createElement("h3");
    name.textContent = p.nome;
    const cardFooter = document.createElement("div");
    cardFooter.className = "card-footer";
    const price = document.createElement("span");
    price.className = "preco";
    price.textContent = `${p.preco} Kz`;
    const addButton = document.createElement("button");
    addButton.className = "btn-add";
    addButton.type = "button";
    addButton.textContent = "+";
    addButton.setAttribute("aria-label", `Adicionar ${p.nome} ao carrinho`);
    addButton.addEventListener("click", () => {
      addToCart(p);
    });
    const detailsButton = document.createElement("button");
    detailsButton.className = "btn-details";
    detailsButton.type = "button";
    detailsButton.textContent = "Ver detalhes";
    detailsButton.addEventListener("click", () => showProductDetails(p));

    cardFooter.append(price, addButton);
    cardInfo.append(name, cardFooter, detailsButton);
    productCard.append(imageContainer, cardInfo);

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
  mountCustomerFooter();
  try {
    hasCurrentTable = await verifyCurrentTable();
  } catch (error) {
    console.error("Erro ao verificar a mesa atual:", error);
    showTableVerificationError();
    return;
  }

  if (!hasCurrentTable) {
    window.location.replace("login.html");
    return;
  }

  document.body.classList.remove("customer-session-pending");
  startCurrentTableSessionCheck();

  try {
    products = (await getProducts()).filter((product) => product.disponivel);
    filterProducts("Todos");
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    categoriesSection.innerHTML = "<p>Erro ao carregar o menu. Tente novamente.</p>";
  }
});