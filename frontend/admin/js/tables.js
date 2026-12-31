import { requireAdminAuth } from "../../shared/js/admin-auth.js";
import { abrirMesa, criarMesa, fecharMesa, fetchMesas } from "../../shared/js/api.js";

requireAdminAuth();

const statusLabels = {
  livre: "Livre",
  ocupada: "Ocupada",
  reservada: "Reservada",
  fechando_conta: "A fechar conta",
};
const pageSize = 5;
const tableBody = document.querySelector("#tablesTableBody");
const searchInput = document.querySelector("#tableSearch");
const statusFilter = document.querySelector("#tableStatusFilter");
const countLabel = document.querySelector("#tablesCount");
const pagination = document.querySelector("#tablesPagination");
const addTableButton = document.querySelector("#addTableButton");
const tableDialog = document.querySelector("#tableDialog");
const tableForm = document.querySelector("#tableForm");
const tableDialogTitle = document.querySelector("#tableDialogTitle");
const tableNumberInput = document.querySelector("#tableNumber");
const saveTableButton = document.querySelector("#saveTableButton");
const cancelTableButton = document.querySelector("#cancelTableButton");

if (
  !tableBody ||
  !(searchInput instanceof HTMLInputElement) ||
  !(statusFilter instanceof HTMLSelectElement) ||
  !countLabel ||
  !pagination ||
  !addTableButton ||
  !(tableDialog instanceof HTMLDialogElement) ||
  !(tableForm instanceof HTMLFormElement) ||
  !tableDialogTitle ||
  !(tableNumberInput instanceof HTMLInputElement) ||
  !saveTableButton ||
  !cancelTableButton
) {
  throw new Error("Não foi possível inicializar a gestão de mesas.");
}

let tableList = [];
let currentPage = 1;

const getTableStatus = (table) =>
  String(table.estado ?? "").toLocaleLowerCase("pt");

const getFilteredTables = () => {
  const search = searchInput.value.trim().toLocaleLowerCase("pt");
  const selectedStatus = statusFilter.value;

  return tableList.filter((table) => {
    const matchesSearch = `${table.id} ${table.numero}`
      .toLocaleLowerCase("pt")
      .includes(search);
    const matchesStatus =
      selectedStatus === "TODAS" || getTableStatus(table) === selectedStatus;

    return matchesSearch && matchesStatus;
  });
};

const renderPagination = (pageCount) => {
  pagination.replaceChildren();

  const addPageButton = (label, page, options = {}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.page = String(page);

    if (options.current) {
      button.setAttribute("aria-current", "page");
    }
    if (options.disabled) {
      button.disabled = true;
    }
    if (options.label) {
      button.setAttribute("aria-label", options.label);
    }

    pagination.append(button);
  };

  addPageButton("‹", currentPage - 1, {
    disabled: currentPage === 1,
    label: "Página anterior",
  });

  for (let page = 1; page <= pageCount; page += 1) {
    addPageButton(String(page), page, { current: page === currentPage });
  }

  addPageButton("›", currentPage + 1, {
    disabled: currentPage === pageCount || pageCount === 0,
    label: "Próxima página",
  });
};

const renderTables = () => {
  const filteredTables = getFilteredTables();
  const pageCount = Math.ceil(filteredTables.length / pageSize);
  currentPage = Math.min(currentPage, Math.max(pageCount, 1));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleTables = filteredTables.slice(startIndex, startIndex + pageSize);

  tableBody.replaceChildren();

  if (visibleTables.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.className = "empty-tables";
    cell.colSpan = 4;
    cell.textContent = "Nenhuma mesa encontrada.";
    row.append(cell);
    tableBody.append(row);
  } else {
    visibleTables.forEach((table) => {
      const row = document.createElement("tr");
      const idCell = document.createElement("td");
      const numberCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");
      const statusBadge = document.createElement("span");
      const actions = document.createElement("div");
      const status = getTableStatus(table);

      idCell.className = "table-id";
      idCell.textContent = String(table.id);
      numberCell.textContent = String(table.numero);

      statusBadge.className = `table-status table-status-${status}`;
      statusBadge.textContent = statusLabels[status] || status;
      statusCell.append(statusBadge);

      actions.className = "table-actions";
      if (status === "livre") {
        const openButton = document.createElement("button");
        openButton.className = "table-action table-action-primary";
        openButton.type = "button";
        openButton.dataset.action = "open";
        openButton.dataset.id = String(table.id);
        openButton.setAttribute("aria-label", `Abrir mesa ${table.numero}`);
        openButton.textContent = "Abrir mesa";
        actions.append(openButton);
      } else if (status === "ocupada") {
        const closeButton = document.createElement("button");
        closeButton.className = "table-action table-action-primary";
        closeButton.type = "button";
        closeButton.dataset.action = "close";
        closeButton.dataset.id = String(table.id);
        closeButton.setAttribute("aria-label", `Fechar mesa ${table.numero}`);
        closeButton.textContent = "Fechar mesa";
        actions.append(closeButton);
      } else {
        actions.textContent = "—";
      }

      actionsCell.append(actions);
      row.append(idCell, numberCell, statusCell, actionsCell);
      tableBody.append(row);
    });
  }

  const shownEnd = Math.min(startIndex + pageSize, filteredTables.length);
  countLabel.textContent = `Mostrando ${
    filteredTables.length === 0 ? 0 : startIndex + 1
  }–${shownEnd} de ${filteredTables.length} mesas`;
  renderPagination(pageCount);
};

const resetTableForm = () => {
  tableForm.reset();
  tableDialogTitle.textContent = "Adicionar mesa";
  saveTableButton.textContent = "Guardar mesa";
  tableNumberInput.setCustomValidity("");
};

const openAddDialog = () => {
  resetTableForm();
  tableDialog.showModal();
  tableNumberInput.focus();
};

searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderTables();
});

statusFilter.addEventListener("change", () => {
  currentPage = 1;
  renderTables();
});

pagination.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest("button[data-page]");
  if (!(button instanceof HTMLButtonElement) || button.disabled) {
    return;
  }

  currentPage = Number(button.dataset.page);
  renderTables();
});

tableBody.addEventListener("click", async (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest("button[data-action]");
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }

  const table = tableList.find(
    (item) => String(item.id) === button.dataset.id,
  );
  if (!table) {
    return;
  }

  button.disabled = true;
  const isClosing = button.dataset.action === "close";
  try {
    const updatedTable = isClosing
      ? await fecharMesa(table.numero)
      : await abrirMesa(table.numero);
    tableList = tableList.map((item) =>
      String(item.id) === String(updatedTable.id) ? updatedTable : item,
    );
    renderTables();
  } catch (error) {
    console.error(`Erro ao ${isClosing ? "fechar" : "abrir"} mesa:`, error);
    await window.Swal.fire({
      icon: "error",
      title: `Não foi possível ${isClosing ? "fechar" : "abrir"} a mesa`,
      text: "Verifique a ligação ao servidor e tente novamente.",
    });
    button.disabled = false;
  }
});

addTableButton.addEventListener("click", openAddDialog);
cancelTableButton.addEventListener("click", () => tableDialog.close());
tableDialog.addEventListener("close", resetTableForm);
addTableButton.disabled = true;

tableForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const numero = Number(tableNumberInput.value);
  const validNumber = Number.isSafeInteger(numero) && numero > 0;
  const duplicateNumber = tableList.some(
    (table) => Number(table.numero) === numero,
  );

  tableNumberInput.setCustomValidity(
    !validNumber
      ? "Introduza um número de mesa inteiro e positivo."
      : duplicateNumber
        ? "Já existe uma mesa com este número."
        : "",
  );
  if (!tableForm.reportValidity()) {
    return;
  }

  saveTableButton.disabled = true;
  try {
    const createdTable = await criarMesa(numero);
    tableList = [...tableList, createdTable];
    searchInput.value = "";
    statusFilter.value = "TODAS";
    currentPage = Math.ceil(tableList.length / pageSize);
    renderTables();
    tableDialog.close();
  } catch (error) {
    console.error("Erro ao criar mesa:", error);
    await window.Swal.fire({
      icon: "error",
      title: "Não foi possível criar a mesa",
      text: "Verifique se o número já existe e tente novamente.",
    });
  } finally {
    saveTableButton.disabled = false;
  }
});

const loadTables = async () => {
  tableBody.innerHTML =
    '<tr><td class="empty-tables" colspan="4">Carregando mesas...</td></tr>';

  try {
    const tables = await fetchMesas();
    if (!Array.isArray(tables)) {
      throw new Error("A resposta da API de mesas é inválida.");
    }

    tableList = tables;
    renderTables();
  } catch (error) {
    console.error("Erro ao carregar mesas:", error);
    tableBody.innerHTML =
      '<tr><td class="empty-tables" colspan="4">Não foi possível carregar as mesas.</td></tr>';
    countLabel.textContent = "";
    pagination.replaceChildren();
  } finally {
    addTableButton.disabled = false;
  }
};

loadTables();
