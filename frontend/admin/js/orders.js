import { fetchPedidos } from "../../shared/js/api.js";

const statusLabels = {
  ABERTO: "Pendente",
  EM_PREPARO: "Em Preparação",
  PRONTO: "Em Entrega",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

const pageSize = 5;
const tableBody = document.querySelector("#ordersTableBody");
const searchInput = document.querySelector("#orderSearch");
const statusFilter = document.querySelector("#statusFilter");
const countLabel = document.querySelector("#ordersCount");
const pagination = document.querySelector("#ordersPagination");
const orderDialog = document.querySelector("#orderDialog");
const dialogTitle = document.querySelector("#orderDialogTitle");
const dialogDetails = document.querySelector("#orderDialogDetails");
let currentPage = 1;
let orders = [];

const formatTotal = (total) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(total)} Kz`;

const getTableNumber = (order) =>
  order.mesa?.numero ?? order.tableNumber ?? order.table ?? "-";

const getOrderStatus = (order) => order.estado ?? order.status;
const getOrderDate = (order) =>
  order.dataHora ?? order.createdAt ?? order.created_at ?? order.date;
const formatOrderDate = (order) => {
  const date = new Date(getOrderDate(order));
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("pt-PT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
};

const getFilteredOrders = () => {
  const search = searchInput.value.trim().toLocaleLowerCase("pt");
  const selectedStatus = statusFilter.value;

  return orders.filter((order) => {
    const matchesSearch =
      `#PED${order.id} Mesa ${getTableNumber(order)}`
        .toLocaleLowerCase("pt")
        .includes(search);
    const matchesStatus =
      selectedStatus === "TODOS" || getOrderStatus(order) === selectedStatus;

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
      const status = getOrderStatus(order) ?? "DESCONHECIDO";
      row.innerHTML = `
        <td class="order-code">#PED${order.id}</td>
        <td>Mesa ${getTableNumber(order)}</td>
        <td>${formatOrderDate(order)}</td>
        <td>${formatTotal(order.total)}</td>
        <td><span class="order-status status-${status.toLowerCase()}">${statusLabels[status] ?? status}</span></td>
        <td>
          <div class="order-actions">
            <button class="order-action order-action-primary" type="button" data-action="details" data-id="${order.id}" aria-label="Ver pedido #PED${order.id}">⌕</button>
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

const openOrderDialog = (order) => {
  const status = getOrderStatus(order) ?? "DESCONHECIDO";
  const items = Array.isArray(order.itens)
    ? order.itens
        .map((item) => {
          const name = item.produto?.nome ?? item.produtoNome ?? "Produto desconhecido";
          const quantity = item.quantidade ?? 1;
          return `${name} — ${quantity}x`;
        })
        .join("\n")
    : "Nenhum item encontrado";

  dialogTitle.textContent = `Pedido #PED${order.id}`;
  dialogDetails.textContent = `Mesa: ${getTableNumber(order)}\nData: ${formatOrderDate(order)}\nTotal: ${formatTotal(order.total)}\nEstado: ${statusLabels[status] ?? status}\n\nProdutos:\n${items}`;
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

  if (button.dataset.action === "details") {
    openOrderDialog(order);
  }
});

document.querySelector("#closeOrderDialog").addEventListener("click", () => {
  orderDialog.close();
});

const loadOrders = async () => {
  tableBody.innerHTML =
    '<tr><td class="empty-orders" colspan="6">Carregando pedidos...</td></tr>';

  try {
    const response = await fetchPedidos();
    if (!Array.isArray(response)) {
      throw new Error("A resposta da API de pedidos é inválida.");
    }

    orders = response;
    renderOrders();
  } catch (error) {
    console.error("Erro ao carregar pedidos:", error);
    tableBody.innerHTML =
      '<tr><td class="empty-orders" colspan="6">Não foi possível carregar os pedidos.</td></tr>';
    countLabel.textContent = "";
    pagination.replaceChildren();
  }
};

loadOrders();
