import { abrirMesa, criarPedido, fetchMesas } from "./api.js";

export let cart = [];
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");

const updateCartCount = () => {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll("#cart-count").forEach((counter) => {
    counter.textContent = String(count);
    counter.hidden = count === 0;
  });
};

const formatPrice = (price) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(price)} Kz`;

const renderCart = () => {
  updateCartCount();
  cartItems.replaceChildren();
  const total = cart.reduce(
    (sum, { product, quantity }) => sum + Number(product.preco) * quantity,
    0,
  );
  cartTotal.textContent = formatPrice(total);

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
  const btnCheckout = document.querySelector(".btn-checkout");
  const btnClearCart = document.querySelector(".btn-clear-cart");
  const tableNumberInput = document.getElementById("cart-table-number");

  updateCartCount();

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

  btnClearCart.addEventListener("click", () => {
    cart = [];
    renderCart();
  });

  btnCheckout.addEventListener("click", async () => {
    if (cart.length === 0) {
      window.Swal.fire({
        icon: "warning",
        title: "Carrinho vazio",
        text: "Adicione produtos ao carrinho antes de finalizar.",
        confirmButtonText: "Entendido",
      });
      return;
    }

    const tableNumber = Number(tableNumberInput.value);
    if (!Number.isSafeInteger(tableNumber) || tableNumber < 1) {
      tableNumberInput.reportValidity();
      tableNumberInput.focus();
      return;
    }

    btnCheckout.disabled = true;
    try {
      const tables = await fetchMesas();
      const table = tables.find(
        (item) => Number(item.numero) === tableNumber,
      );
      if (!table) {
        throw new Error(`A mesa ${tableNumber} não está cadastrada.`);
      }

      const tableStatus = String(table.estado).toUpperCase();
      if (tableStatus === "LIVRE") {
        await abrirMesa(tableNumber);
      } else if (tableStatus !== "OCUPADA") {
        throw new Error(`A mesa ${tableNumber} não está disponível.`);
      }

      const order = await criarPedido({
        numeroMesa: tableNumber,
        itens: cart.map(({ product, quantity }) => ({
          produtoId: product.id,
          quantidade: quantity,
        })),
      });
      if (order?.id === undefined || order?.id === null) {
        throw new Error("A API não devolveu o identificador do pedido.");
      }

      cart = [];
      renderCart();
      window.location.href = `tracking.html?pedido=${encodeURIComponent(order.id)}`;
    } catch (error) {
      console.error("Erro ao finalizar o pedido:", error);
      window.alert(error.message || "Não foi possível finalizar o pedido.");
    } finally {
      btnCheckout.disabled = false;
    }
  });
});
