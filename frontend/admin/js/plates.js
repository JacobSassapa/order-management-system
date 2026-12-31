import { requireAdminAuth } from "../../shared/js/admin-auth.js";
import { getProducts } from "../../shared/js/products.js";
import {
  atualizarProduto,
  criarProduto,
  deletarProduto,
  fetchPedidos,
  fetchProdutoPorId,
} from "../../shared/js/api.js";
import { showProductDetails } from "../../shared/js/product-details.js";

requireAdminAuth();

const platesGrid = document.querySelector("#platesGrid");
const plateSearchInput = document.querySelector("#plateSearch");
const addPlateButton = document.querySelector("#addPlateButton");
const plateDialog = document.querySelector("#plateDialog");
const plateForm = document.querySelector("#plateForm");
const plateDialogTitle = document.querySelector("#plateDialogTitle");
const savePlateButton = document.querySelector("#savePlateButton");
const cancelPlateButton = document.querySelector("#cancelPlateButton");
const plateNameInput = document.querySelector("#plateName");
const plateCategoryInput = document.querySelector("#plateCategory");
const platePriceInput = document.querySelector("#platePrice");
const plateDescriptionInput = document.querySelector("#plateDescription");
const plateImageInput = document.querySelector("#plateImage");
const plateAvailabilityInput = document.querySelector("#plateAvailability");

if (
  !platesGrid ||
  !(plateSearchInput instanceof HTMLInputElement) ||
  !addPlateButton ||
  !(plateDialog instanceof HTMLDialogElement) ||
  !(plateForm instanceof HTMLFormElement) ||
  !plateDialogTitle ||
  !savePlateButton ||
  !cancelPlateButton ||
  !(plateNameInput instanceof HTMLInputElement) ||
  !(plateCategoryInput instanceof HTMLSelectElement) ||
  !(platePriceInput instanceof HTMLInputElement) ||
  !(plateDescriptionInput instanceof HTMLTextAreaElement) ||
  !(plateImageInput instanceof HTMLInputElement) ||
  !(plateAvailabilityInput instanceof HTMLInputElement)
) {
  throw new Error("Não foi possível inicializar a gestão de pratos.");
}

const fallbackImage = "../../assets/images/rice-plate.jpg";
const priceFormatter = new Intl.NumberFormat("de-DE", {
  maximumFractionDigits: 0,
});
let plateList = [];
let editingPlateId = null;

const isProductReferencedInOrders = async (productId) => {
  const orders = await fetchPedidos();
  if (!Array.isArray(orders)) {
    throw new Error("A resposta da API de pedidos é inválida.");
  }

  return orders.some((order) =>
    order.itens?.some(
      (item) => Number(item.produto?.id) === Number(productId),
    ),
  );
};

const createActionButton = (className, label, icon) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `plate-action-button ${className}`;
  button.setAttribute("aria-label", label);
  button.innerHTML = icon;
  return button;
};

const createPlateCard = (product) => {
  const card = document.createElement("article");
  card.className = "plate-card";

  const image = document.createElement("img");
  image.className = "plate-card-image";
  image.src = product.imagemUrl || fallbackImage;
  image.alt = product.nome;
  image.addEventListener(
    "error",
    () => {
      image.src = fallbackImage;
    },
    { once: true },
  );

  const content = document.createElement("div");
  content.className = "plate-card-content";

  const name = document.createElement("h3");
  name.textContent = product.nome;
  name.title = product.nome;

  const footer = document.createElement("div");
  footer.className = "plate-card-footer";

  const price = document.createElement("span");
  price.className = "plate-card-price";
  price.textContent = `${priceFormatter.format(Number(product.preco))} Kz`;

  const actions = document.createElement("div");
  actions.className = "plate-card-actions";

  const availability = document.createElement("span");
  availability.className = "plate-availability";
  availability.textContent = product.disponivel ? "Disponível" : "Indisponível";
  if (!product.disponivel) {
    availability.classList.add("is-unavailable");
  }

  const detailsButton = document.createElement("button");
  detailsButton.className = "plate-details-button";
  detailsButton.type = "button";
  detailsButton.textContent = "Ver detalhes";
  detailsButton.addEventListener("click", () => showProductDetails(product));

  const editButton = createActionButton(
    "edit-plate-button",
    `Editar ${product.nome}`,
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.04a1 1 0 0 0 0-1.42l-2.5-2.5a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 2-1.66z"/></svg>',
  );
  editButton.addEventListener("click", () => openEditDialog(product));

  const deleteButton = createActionButton(
    "delete-plate-button",
    `Remover ${product.nome}`,
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
  );
  deleteButton.addEventListener("click", async () => {
    const result = await window.Swal.fire({
      icon: "warning",
      title: "Remover prato?",
      text: `Tem certeza que deseja remover "${product.nome}"?`,
      showCancelButton: true,
      confirmButtonText: "Sim, remover",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#713412",
      cancelButtonColor: "#6b7280",
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    deleteButton.disabled = true;
    try {
      await deletarProduto(product.id);
      plateList = plateList.filter((plate) => plate.id !== product.id);
      renderPlates();
    } catch (error) {
      console.error("Erro ao remover prato:", error);
      let isReferenced = false;
      try {
        isReferenced = await isProductReferencedInOrders(product.id);
      } catch (referenceError) {
        console.error(
          "Erro ao verificar se o prato está associado a pedidos:",
          referenceError,
        );
      }

      await window.Swal.fire({
        icon: "error",
        title: isReferenced
          ? "Prato associado a pedidos"
          : "Não foi possível remover o prato",
        text: isReferenced
          ? "Este prato aparece em pedidos existentes e não pode ser apagado. Edite-o e desative a opção Disponível para o ocultar do menu."
          : "Verifique a ligação ao servidor e tente novamente.",
      });
      deleteButton.disabled = false;
    }
  });

  actions.append(availability, editButton, deleteButton);
  footer.append(price, actions);
  content.append(name, footer, detailsButton);
  card.append(image, content);

  return card;
};

const renderPlates = () => {
  platesGrid.replaceChildren();

  if (plateList.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "plates-empty-state";
    emptyState.textContent = "Nenhum prato cadastrado.";
    platesGrid.append(emptyState);
    return;
  }

  const searchTerm = plateSearchInput.value.trim().toLocaleLowerCase("pt");
  const filteredPlates = plateList.filter((product) =>
    [product.nome, product.descricao, product.categoria].some((value) =>
      String(value ?? "")
        .toLocaleLowerCase("pt")
        .includes(searchTerm),
    ),
  );

  if (filteredPlates.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "plates-empty-state";
    emptyState.textContent = "Nenhum prato encontrado.";
    platesGrid.append(emptyState);
    return;
  }

  filteredPlates.forEach((product) => {
    platesGrid.append(createPlateCard(product));
  });
};

const resetPlateForm = () => {
  plateForm.reset();
  editingPlateId = null;
  plateDialogTitle.textContent = "Adicionar prato";
  savePlateButton.textContent = "Guardar prato";
};

const openAddDialog = () => {
  resetPlateForm();
  plateDialog.showModal();
  plateNameInput.focus();
};

const openEditDialog = async (product) => {
  try {
    const freshProduct = await fetchProdutoPorId(product.id);
    resetPlateForm();
    editingPlateId = freshProduct.id;
    plateDialogTitle.textContent = "Editar prato";
    savePlateButton.textContent = "Guardar alterações";
    plateNameInput.value = freshProduct.nome;
    plateCategoryInput.value = freshProduct.categoria;
    platePriceInput.value = String(freshProduct.preco);
    plateDescriptionInput.value = freshProduct.descricao || "";
    plateImageInput.value = freshProduct.imagemUrl || "";
    plateAvailabilityInput.checked = Boolean(freshProduct.disponivel);
    plateDialog.showModal();
    plateNameInput.focus();
  } catch (error) {
    console.error("Erro ao carregar o prato:", error);
  }
};

addPlateButton.addEventListener("click", openAddDialog);
plateSearchInput.addEventListener("input", renderPlates);
cancelPlateButton.addEventListener("click", () => plateDialog.close());
plateDialog.addEventListener("close", resetPlateForm);
addPlateButton.disabled = true;

plateForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const isCreating = editingPlateId === null;
  const productId = editingPlateId;
  const existingProduct = plateList.find((plate) => plate.id === productId);
  const product = {
    nome: plateNameInput.value.trim(),
    descricao: plateDescriptionInput.value.trim(),
    preco: Number(platePriceInput.value),
    categoria: plateCategoryInput.value,
    imagemUrl: plateImageInput.value.trim(),
    disponivel: plateAvailabilityInput.checked,
    destaque: existingProduct?.destaque ?? false,
  };

  savePlateButton.disabled = true;
  try {
    const savedProduct = isCreating
      ? await criarProduto(product)
      : await atualizarProduto(productId, product);

    if (isCreating) {
      plateList = [...plateList, savedProduct];
    } else {
      plateList = plateList.map((plate) =>
        plate.id === productId ? savedProduct : plate,
      );
    }

    renderPlates();
    plateDialog.close();
  } catch (error) {
    console.error("Erro ao guardar prato:", error);
    await window.Swal.fire({
      icon: "error",
      title: "Não foi possível guardar o prato",
      text: "Verifique os dados e a ligação ao servidor e tente novamente.",
    });
  } finally {
    savePlateButton.disabled = false;
  }
});

const loadPlates = async () => {
  platesGrid.textContent = "Carregando pratos...";

  try {
    const products = await getProducts();
    if (!Array.isArray(products)) {
      throw new Error("A resposta da API de produtos é inválida.");
    }

    plateList = products.map((product) => ({ ...product }));
    renderPlates();
  } catch (error) {
    platesGrid.textContent = "Não foi possível carregar os pratos.";
    console.error("Erro ao carregar os pratos:", error);
  } finally {
    addPlateButton.disabled = false;
  }
};

loadPlates();