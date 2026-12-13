export let cart = [];

export const addToCart = (product) => {
  cart = [...cart, product];
  console.log(cart);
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
    });
  } else {
    console.error("O botão de abrir o carrinho não foi encontrado no HTML!");
  }

  btnCloseCart.addEventListener("click", closeCart);
  btnContinueShopping.addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);
});
