import { requireAdminAuth } from "../../shared/js/admin-auth.js";
import {
  atualizarStatusPedido,
  fetchPedidoPorId,
  fetchPedidos,
} from "../../shared/js/api.js";

requireAdminAuth();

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
const dialogStatus = document.querySelector("#orderStatus");
let dialogOrderId = null;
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

  dialogOrderId = order.id;
  dialogTitle.textContent = `Pedido #PED${order.id}`;
  dialogDetails.replaceChildren();

  const summary = document.createElement("dl");
  summary.className = "dialog-summary";
  [["Mesa", getTableNumber(order)], ["Data", formatOrderDate(order)], ["Total", formatTotal(order.total)]].forEach(([label, value]) => {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    summary.append(term, description);
  });

  const productsTitle = document.createElement("h3");
  productsTitle.className = "dialog-products-title";
  productsTitle.textContent = "Produtos";

  const products = document.createElement("p");
  products.className = "dialog-products";
  products.textContent = items;

  dialogDetails.append(summary, productsTitle, products);
  dialogStatus.value = status === "DESCONHECIDO" ? "ABERTO" : status;
  dialogStatus.disabled = status === "ENTREGUE" || status === "CANCELADO";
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

tableBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "details") {
    button.disabled = true;
    try {
      const order = await fetchPedidoPorId(button.dataset.id);
      openOrderDialog(order);
    } catch (error) {
      console.error("Erro ao carregar detalhes do pedido:", error);
    } finally {
      button.disabled = false;
    }
  }
});

dialogStatus.addEventListener("change", async () => {
  if (dialogOrderId === null) return;

  const previousStatus = getOrderStatus(
    orders.find((order) => order.id === dialogOrderId) ?? {},
  );
  const requestedStatus = dialogStatus.value;

  if (requestedStatus === "ENTREGUE" || requestedStatus === "CANCELADO") {
    orderDialog.close();

    const result = await window.Swal.fire({
      icon: "warning",
      title: requestedStatus === "ENTREGUE"
        ? "Marcar pedido como entregue?"
        : "Cancelar pedido?",
      text: "Depois de confirmar, o estado não poderá ser alterado.",
      showCancelButton: true,
      confirmButtonText: requestedStatus === "ENTREGUE" ? "Marcar entregue" : "Cancelar pedido",
      cancelButtonText: "Voltar",
      confirmButtonColor: "#713412",
      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      dialogStatus.value = previousStatus ?? "ABERTO";
      dialogStatus.disabled = previousStatus === "ENTREGUE" || previousStatus === "CANCELADO";
      orderDialog.showModal();
      return;
    }
  }

  dialogStatus.disabled = true;
  try {
    const updatedOrder = await atualizarStatusPedido(
      dialogOrderId,
      dialogStatus.value,
    );
    orders = orders.map((order) =>
      order.id === dialogOrderId ? updatedOrder : order,
    );
    renderOrders();
  } catch (error) {
    console.error("Erro ao atualizar estado do pedido:", error);
    dialogStatus.value = previousStatus ?? "ABERTO";
    if (!orderDialog.open) {
      orderDialog.showModal();
    }
  } finally {
    const currentStatus = getOrderStatus(
      orders.find((order) => order.id === dialogOrderId) ?? {},
    );
    dialogStatus.disabled = currentStatus === "ENTREGUE" || currentStatus === "CANCELADO";
  }
});

document.querySelector("#closeOrderDialog").addEventListener("click", () => {
  dialogOrderId = null;
  dialogStatus.disabled = false;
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
