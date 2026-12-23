const tables = [
  { id: 1, numero: "#23421L", status: "livre" },
  { id: 2, numero: "#85930M", status: "ocupada" },
  { id: 3, numero: "#11204K", status: "reservada" },
  { id: 4, numero: "#99812X", status: "livre" },
  { id: 5, numero: "#44510B", status: "ocupada" },
  { id: 6, numero: "#77209C", status: "livre" },
  { id: 7, numero: "#60123R", status: "reservada" },
  { id: 8, numero: "#30544P", status: "ocupada" },
  { id: 9, numero: "#12987D", status: "livre" },
  { id: 10, numero: "#55001F", status: "ocupada" },
  { id: 11, numero: "#88321Z", status: "livre" },
  { id: 12, numero: "#20847T", status: "reservada" },
];

const statusLabels = {
  livre: "Livre",
  ocupada: "Ocupada",
  reservada: "Reservada",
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
const tableStatusInput = document.querySelector("#tableStatus");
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
  !(tableStatusInput instanceof HTMLSelectElement) ||
  !saveTableButton ||
  !cancelTableButton
) {
  throw new Error("Não foi possível inicializar a gestão de mesas.");
}

let tableList = tables.map((table) => ({ ...table }));
let currentPage = 1;
let editingTableId = null;
let nextTableId =
  Math.max(0, ...tableList.map((table) => Number(table.id) || 0)) + 1;

const getFilteredTables = () => {
  const search = searchInput.value.trim().toLocaleLowerCase("pt");
  const selectedStatus = statusFilter.value;

  return tableList.filter((table) => {
    const matchesSearch = `${table.id} ${table.numero}`
      .toLocaleLowerCase("pt")
      .includes(search);
    const matchesStatus =
      selectedStatus === "TODAS" || table.status === selectedStatus;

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
      const editButton = document.createElement("button");
      const deleteButton = document.createElement("button");

      idCell.className = "table-id";
      idCell.textContent = String(table.id);
      numberCell.textContent = table.numero;

      statusBadge.className = `table-status table-status-${table.status}`;
      statusBadge.textContent = statusLabels[table.status] || table.status;
      statusCell.append(statusBadge);

      actions.className = "table-actions";
      editButton.className = "table-action table-action-primary";
      editButton.type = "button";
      editButton.dataset.action = "edit";
      editButton.dataset.id = String(table.id);
      editButton.setAttribute("aria-label", `Editar mesa ${table.numero}`);
      editButton.textContent = "✎";

      deleteButton.className = "table-action table-action-delete";
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.dataset.id = String(table.id);
      deleteButton.setAttribute("aria-label", `Eliminar mesa ${table.numero}`);
      deleteButton.textContent = "×";

      actions.append(editButton, deleteButton);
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
  editingTableId = null;
  tableDialogTitle.textContent = "Adicionar mesa";
  saveTableButton.textContent = "Guardar mesa";
  tableNumberInput.setCustomValidity("");
};

const openAddDialog = () => {
  resetTableForm();
  tableDialog.showModal();
  tableNumberInput.focus();
};

const openEditDialog = (table) => {
  resetTableForm();
  editingTableId = table.id;
  tableDialogTitle.textContent = `Editar mesa ${table.numero}`;
  saveTableButton.textContent = "Guardar alterações";
  tableNumberInput.value = table.numero;
  tableStatusInput.value = table.status;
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

  if (button.dataset.action === "edit") {
    openEditDialog(table);
    return;
  }

  if (button.dataset.action === "delete") {
    const result = await window.Swal.fire({
      icon: "warning",
      title: "Eliminar mesa?",
      text: `Tem certeza que deseja eliminar a mesa ${table.numero}?`,
      showCancelButton: true,
      confirmButtonText: "Sim, eliminar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#713412",
      cancelButtonColor: "#6b7280",
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    tableList = tableList.filter(
      (item) => String(item.id) !== button.dataset.id,
    );
    renderTables();
  }
});

addTableButton.addEventListener("click", openAddDialog);
cancelTableButton.addEventListener("click", () => tableDialog.close());
tableDialog.addEventListener("close", resetTableForm);

tableForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const numero = tableNumberInput.value.trim();
  const duplicateNumber = tableList.some(
    (table) =>
      table.numero.toLocaleLowerCase("pt") === numero.toLocaleLowerCase("pt") &&
      String(table.id) !== String(editingTableId),
  );

  tableNumberInput.setCustomValidity(
    duplicateNumber ? "Já existe uma mesa com este número." : "",
  );
  if (!tableForm.reportValidity()) {
    return;
  }

  const updatedTable = {
    id: editingTableId ?? nextTableId++,
    numero,
    status: tableStatusInput.value,
  };

  const isNewTable = editingTableId === null;
  if (isNewTable) {
    tableList = [...tableList, updatedTable];
    searchInput.value = "";
    statusFilter.value = "TODAS";
    currentPage = Math.ceil(tableList.length / pageSize);
  } else {
    tableList = tableList.map((table) =>
      String(table.id) === String(editingTableId) ? updatedTable : table,
    );
  }

  renderTables();
  tableDialog.close();
});

renderTables();