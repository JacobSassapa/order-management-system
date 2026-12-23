import { products as initialProducts } from "../../shared/js/products.js";

const platesGrid = document.querySelector("#platesGrid");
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
let plateList = initialProducts.map((product) => ({ ...product }));
let editingPlateId = null;
let nextPlateId =
  Math.max(0, ...plateList.map((product) => Number(product.id) || 0)) + 1;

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

    plateList = plateList.filter((plate) => plate.id !== product.id);
    renderPlates();
  });

  actions.append(availability, editButton, deleteButton);
  footer.append(price, actions);
  content.append(name, footer);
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

  plateList.forEach((product) => {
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

const openEditDialog = (product) => {
  resetPlateForm();
  editingPlateId = product.id;
  plateDialogTitle.textContent = "Editar prato";
  savePlateButton.textContent = "Guardar alterações";
  plateNameInput.value = product.nome;
  plateCategoryInput.value = product.categoria;
  platePriceInput.value = String(product.preco);
  plateDescriptionInput.value = product.descricao || "";
  plateImageInput.value = product.imagemUrl || "";
  plateAvailabilityInput.checked = Boolean(product.disponivel);
  plateDialog.showModal();
  plateNameInput.focus();
};

addPlateButton.addEventListener("click", openAddDialog);
cancelPlateButton.addEventListener("click", () => plateDialog.close());
plateDialog.addEventListener("close", resetPlateForm);

plateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const product = {
    id: editingPlateId ?? nextPlateId++,
    nome: plateNameInput.value.trim(),
    descricao: plateDescriptionInput.value.trim(),
    preco: Number(platePriceInput.value),
    categoria: plateCategoryInput.value,
    imagemUrl: plateImageInput.value.trim(),
    disponivel: plateAvailabilityInput.checked,
  };

  if (editingPlateId === null) {
    plateList = [...plateList, product];
  } else {
    plateList = plateList.map((plate) =>
      plate.id === editingPlateId ? product : plate,
    );
  }

  renderPlates();
  plateDialog.close();
});

renderPlates();