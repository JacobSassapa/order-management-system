const statusLabels = {
  ABERTO: "Pendente",
  EM_PREPARO: "Em Preparação",
  PRONTO: "Em Entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

const sampleOrders = [
  {
    mesa: { numero: 12 },
    date: "12/01/2026 – 14:30",
    total: 15000,
    status: "EM_PREPARO",
  },
  {
    mesa: { numero: 8 },
    date: "12/01/2026 – 13:20",
    total: 12000,
    status: "PRONTO",
  },
  {
    mesa: { numero: 5 },
    date: "12/01/2026 – 12:50",
    total: 18000,
    status: "ENTREGUE",
  },
  {
    mesa: { numero: 3 },
    date: "12/01/2026 – 12:30",
    total: 20000,
    status: "CANCELADO",
  },
  {
    mesa: { numero: 15 },
    date: "12/01/2026 – 11:45",
    total: 14000,
    status: "ABERTO",
  },
];

// Dados locais de demonstração; substituir pela lista devolvida pela API.
const orders = Array.from({ length: 25 }, (_, index) => ({
  ...sampleOrders[index % sampleOrders.length],
  id: 12345 - index,
}));

const pageSize = 5;
const tableBody = document.querySelector("#ordersTableBody");
const searchInput = document.querySelector("#orderSearch");
const statusFilter = document.querySelector("#statusFilter");
const countLabel = document.querySelector("#ordersCount");
const pagination = document.querySelector("#ordersPagination");
const orderDialog = document.querySelector("#orderDialog");
const orderForm = document.querySelector("#orderForm");
const dialogTitle = document.querySelector("#orderDialogTitle");
const dialogDetails = document.querySelector("#orderDialogDetails");
const dialogStatusField = document.querySelector("#dialogStatusField");
const dialogOrderStatus = document.querySelector("#dialogOrderStatus");
const saveOrderButton = document.querySelector("#saveOrder");
let currentPage = 1;
let selectedOrderId = null;

const formatTotal = (total) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(total)} Kz`;

const getTableNumber = (order) =>
  order.mesa?.numero ?? order.tableNumber ?? order.table ?? "-";

const getFilteredOrders = () => {
  const search = searchInput.value.trim().toLocaleLowerCase("pt");
  const selectedStatus = statusFilter.value;

  return orders.filter((order) => {
    const matchesSearch =
      `#PED${order.id} Mesa ${getTableNumber(order)}`
        .toLocaleLowerCase("pt")
        .includes(search);
    const matchesStatus =
      selectedStatus === "TODOS" || order.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });
};

const renderPagination = (pageCount) => {
  pagination.innerHTML = "";

  const addPageButton = (label, page, options = {}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.page = page;
    if (options.current) button.setAttribute("aria-current", "page");
    if (options.disabled) button.disabled = true;
    if (options.label) button.setAttribute("aria-label", options.label);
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

const renderOrders = () => {
  const filteredOrders = getFilteredOrders();
  const pageCount = Math.ceil(filteredOrders.length / pageSize);
  currentPage = Math.min(currentPage, Math.max(pageCount, 1));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  tableBody.innerHTML = "";

  if (visibleOrders.length === 0) {
    tableBody.innerHTML =
      '<tr><td class="empty-orders" colspan="6">Nenhum pedido encontrado.</td></tr>';
  } else {
    visibleOrders.forEach((order) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="order-code">#PED${order.id}</td>
        <td>Mesa ${getTableNumber(order)}</td>
        <td>${order.date}</td>
        <td>${formatTotal(order.total)}</td>
        <td><span class="order-status status-${order.status.toLowerCase()}">${statusLabels[order.status]}</span></td>
        <td>
          <div class="order-actions">
            <button class="order-action order-action-primary" type="button" data-action="edit" data-id="${order.id}" aria-label="Editar pedido #PED${order.id}">✎</button>
          </div>
        </td>`;
      tableBody.append(row);
    });
  }

  const shownEnd = Math.min(startIndex + pageSize, filteredOrders.length);
  countLabel.textContent = `Mostrando ${
    filteredOrders.length === 0 ? 0 : startIndex + 1
  }–${shownEnd} de ${filteredOrders.length} pedidos`;
  renderPagination(pageCount);
};

const openOrderDialog = (order, editing) => {
  selectedOrderId = order.id;
  dialogTitle.textContent = editing
    ? `Editar pedido #PED${order.id}`
    : `Pedido #PED${order.id}`;
  dialogDetails.textContent = `Mesa: ${getTableNumber(order)}\nData: ${order.date}\nTotal: ${formatTotal(order.total)}\nEstado: ${statusLabels[order.status]}`;
  dialogStatusField.hidden = !editing;
  saveOrderButton.hidden = !editing;
  dialogOrderStatus.value = order.status;
  orderDialog.showModal();
};

searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderOrders();
});

statusFilter.addEventListener("change", () => {
  currentPage = 1;
  renderOrders();
});

pagination.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;

  currentPage = Number(button.dataset.page);
  renderOrders();
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const order = orders.find((item) => item.id === Number(button.dataset.id));
  if (!order) return;

  if (button.dataset.action === "edit") {
    openOrderDialog(order, true);
  }
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const order = orders.find((item) => item.id === selectedOrderId);
  if (!order) return;

  order.status = dialogOrderStatus.value;
  orderDialog.close();
  renderOrders();
});

document.querySelector("#closeOrderDialog").addEventListener("click", () => {
  orderDialog.close();
});

renderOrders();
