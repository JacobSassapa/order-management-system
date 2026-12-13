export let cart = [];
const cartItems = document.querySelector("#cart-items");

const formatPrice = (price) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(price)} Kz`;

const renderCart = () => {
  cartItems.replaceChildren();

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "cart-empty";
    emptyMessage.textContent = "O carrinho está vazio.";
    cartItems.appendChild(emptyMessage);
    return;
  }

  cart.forEach(({ product, quantity }, index) => {
    const itemElement = document.createElement("article");
    itemElement.className = "cart-item";

    const image = document.createElement("img");
    image.className = "item-img";
    image.src = product.imagemUrl;
    image.alt = product.nome;

    const details = document.createElement("div");
    details.className = "item-details";

    const name = document.createElement("h4");
    name.textContent = product.nome;

    const description = document.createElement("p");
    description.textContent = product.descricao;

    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = formatPrice(product.preco);

    details.append(name, description, price);

    const actions = document.createElement("div");
    actions.className = "item-actions";

    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.textContent = "−";
    decreaseButton.setAttribute(
      "aria-label",
      `Diminuir quantidade de ${product.nome}`,
    );
    decreaseButton.addEventListener("click", () => {
      updateQuantity(index, -1);
    });

    const quantityLabel = document.createElement("span");
    quantityLabel.textContent = quantity;

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.textContent = "+";
    increaseButton.setAttribute(
      "aria-label",
      `Aumentar quantidade de ${product.nome}`,
    );
    increaseButton.addEventListener("click", () => {
      updateQuantity(index, 1);
    });

    quantityControl.append(decreaseButton, quantityLabel, increaseButton);

    const subtotal = document.createElement("span");
    subtotal.className = "item-subtotal";
    subtotal.textContent = formatPrice(product.preco * quantity);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "btn-remove";
    removeButton.setAttribute("aria-label", `Remover ${product.nome} do carrinho`);
    removeButton.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
      </svg>
    `;
    removeButton.addEventListener("click", () => {
      removeFromCart(index);
    });

    actions.append(quantityControl, subtotal, removeButton);
    itemElement.append(image, details, actions);
    cartItems.appendChild(itemElement);
  });
};

const updateQuantity = (index, change) => {
  cart = cart.map((item, itemIndex) =>
    itemIndex === index
      ? { ...item, quantity: Math.max(1, item.quantity + change) }
      : item,
  );
  renderCart();
};

const removeFromCart = (index) => {
  cart = cart.filter((_, itemIndex) => itemIndex !== index);
  renderCart();
};

export const addToCart = (product) => {
  const existingItem = cart.find((item) => item.product.id === product.id);

  if (existingItem) {
    cart = cart.map((item) =>
      item.product.id === product.id
        ? { ...item, quantity: item.quantity + 1 }
        : item,
    );
  } else {
    cart = [...cart, { product, quantity: 1 }];
  }

  renderCart();
};

document.addEventListener("DOMContentLoaded", () => {
  const cartSidebar = document.getElementById("cart-sidebar");
  const cartOverlay = document.getElementById("cart-overlay");
  const btnCloseCart = document.getElementById("btn-close-cart");
  const btnContinueShopping = document.getElementById("btn-continue-shopping");

  const btnOpenCart = document.getElementById("btn-open-cart");

  const openCart = () => {
    cartSidebar.classList.add("active");
    cartOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  const closeCart = () => {
    cartSidebar.classList.remove("active");
    cartOverlay.classList.remove("active");
    document.body.style.overflow = "";
  };

  if (btnOpenCart) {
    btnOpenCart.addEventListener("click", (e) => {
      e.preventDefault();
      openCart();
      renderCart();
    });
  } else {
    console.error("O botão de abrir o carrinho não foi encontrado no HTML!");
  }

  btnCloseCart.addEventListener("click", closeCart);
  btnContinueShopping.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
});
