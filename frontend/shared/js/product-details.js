const fallbackImage = "../../assets/images/rice-plate.jpg";
const priceFormatter = new Intl.NumberFormat("pt-PT", {
  maximumFractionDigits: 0,
});

const dialog = document.createElement("dialog");
dialog.className = "product-details-dialog";
dialog.setAttribute("aria-labelledby", "productDetailsTitle");

const closeButton = document.createElement("button");
closeButton.className = "product-details-close";
closeButton.type = "button";
closeButton.setAttribute("aria-label", "Fechar detalhes");
closeButton.textContent = "×";

const image = document.createElement("img");
image.className = "product-details-image";
image.alt = "";

const content = document.createElement("div");
content.className = "product-details-content";

const category = document.createElement("p");
category.className = "product-details-category";

const title = document.createElement("h2");
title.id = "productDetailsTitle";

const description = document.createElement("p");
description.className = "product-details-description";

const price = document.createElement("p");
price.className = "product-details-price";

const availability = document.createElement("p");
availability.className = "product-details-availability";

const dismissButton = document.createElement("button");
dismissButton.className = "product-details-dismiss";
dismissButton.type = "button";
dismissButton.textContent = "Fechar";

content.append(category, title, description, price, availability, dismissButton);
dialog.append(closeButton, image, content);
document.body.append(dialog);

closeButton.addEventListener("click", () => dialog.close());
dismissButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

export const showProductDetails = (product) => {
  image.src = product.imagemUrl || fallbackImage;
  image.alt = product.nome || "Imagem do prato";
  image.onerror = () => {
    image.onerror = null;
    image.src = fallbackImage;
  };
  category.textContent = product.categoria || "Categoria não informada";
  title.textContent = product.nome || "Prato sem nome";
  description.textContent =
    product.descricao || "Não há descrição disponível para este prato.";

  const amount = Number(product.preco);
  price.textContent = Number.isFinite(amount)
    ? `${priceFormatter.format(amount)} Kz`
    : "Preço não informado";

  availability.textContent = product.disponivel
    ? "Disponível"
    : "Indisponível";
  availability.classList.toggle("is-unavailable", !product.disponivel);

  dialog.showModal();
};
