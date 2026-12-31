import { requireAdminAuth } from "../../shared/js/admin-auth.js";
import {
  fetchHistoricoPedidos,
  fetchPedidoPorId,
} from "../../shared/js/api.js";

requireAdminAuth();

const pageSize = 6;
const historyBody = document.querySelector("#historyTableBody");
const historySearch = document.querySelector("#historySearch");
const periodFilter = document.querySelector("#periodFilter");
const statusFilter = document.querySelector("#statusFilter");
const historyCount = document.querySelector("#historyCount");
const historyPagination = document.querySelector("#historyPagination");
const refreshButton = document.querySelector("#refreshHistory");
const historyDialog = document.querySelector("#historyOrderDialog");
const historyDetails = document.querySelector("#historyOrderDetails");

let historyOrders = [];
let currentPage = 1;

const getCanonicalStatus = (status) => {
  const normalizedStatus = String(status ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleUpperCase("pt");

  if (["ENTREGUE", "CONCLUIDO", "COMPLETED", "DELIVERED"].includes(normalizedStatus)) {
    return "CONCLUIDO";
  }

  if (["CANCELADO", "CANCELED", "CANCELLED"].includes(normalizedStatus)) {
    return "CANCELADO";
  }

  return null;
};

const getOrderNumber = (order) =>
  `#${String(order.id).replace(/^#/, "").padStart(6, "0")}`;

const formatTotal = (total) =>
  `${new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(total)} Kz`;

const formatOrderDate = (date) =>
  new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date)).replace(",", " –");

const getOrderDate = (order) =>
  order.dataHora ?? order.createdAt ?? order.created_at ?? order.date;

const addCell = (row, text, className = "") => {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) cell.className = className;
  row.append(cell);
  return cell;
};

const getFilteredOrders = () => {
  const searchTerm = historySearch.value.trim().toLocaleLowerCase("pt");
  const selectedStatus = statusFilter.value;
  const selectedPeriod = periodFilter.value;
  const now = new Date();
  const periodDays = selectedPeriod === "7_DIAS" ? 7 : selectedPeriod === "30_DIAS" ? 30 : null;
  const earliestDate = periodDays
    ? new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000)
    : null;

  return historyOrders.filter((order) => {
    const status = getCanonicalStatus(order.estado ?? order.status);
    if (!status) return false;

    const matchesStatus = selectedStatus === "TODOS" || status === selectedStatus;
    const searchableText = `${getOrderNumber(order)} ${order.mesa?.numero ?? ""}`
      .toLocaleLowerCase("pt");
    const matchesSearch = searchableText.includes(searchTerm);
    const orderDate = new Date(getOrderDate(order));
    const matchesPeriod = !earliestDate || (orderDate >= earliestDate && orderDate <= now);

    return matchesStatus && matchesSearch && matchesPeriod;
  });
};

const renderPagination = (pageCount) => {
  historyPagination.replaceChildren();

  const addPageButton = (label, page, options = {}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.page = String(page);
    if (options.current) button.setAttribute("aria-current", "page");
    if (options.disabled) button.disabled = true;
    if (options.label) button.setAttribute("aria-label", options.label);
    historyPagination.append(button);
  };

  addPageButton("Anterior", currentPage - 1, {
    disabled: currentPage === 1,
    label: "Página anterior",
  });

  for (let page = 1; page <= pageCount; page += 1) {
    addPageButton(String(page), page, { current: page === currentPage });
  }

  addPageButton("Próximo", currentPage + 1, {
    disabled: pageCount === 0 || currentPage === pageCount,
    label: "Próxima página",
  });
};

const renderOrders = () => {
  const filteredOrders = getFilteredOrders();
  const pageCount = Math.ceil(filteredOrders.length / pageSize);
  currentPage = Math.min(currentPage, Math.max(pageCount, 1));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  historyBody.replaceChildren();

  if (visibleOrders.length === 0) {
    const row = document.createElement("tr");
    const emptyCell = addCell(row, "Nenhum pedido encontrado.", "history-empty");
    emptyCell.colSpan = 5;
    historyBody.append(row);
  } else {
    visibleOrders.forEach((order) => {
      const status = getCanonicalStatus(order.estado ?? order.status);
      const row = document.createElement("tr");
      addCell(row, getOrderNumber(order), "history-order-number");
      addCell(row, formatOrderDate(getOrderDate(order)));
      addCell(row, formatTotal(order.total), "history-total");

      const statusCell = document.createElement("td");
      const statusBadge = document.createElement("span");
      statusBadge.className = `history-status ${
        status === "CONCLUIDO" ? "history-status-completed" : "history-status-canceled"
      }`;
      statusBadge.textContent = status === "CONCLUIDO" ? "Concluído" : "Cancelado";
      statusCell.append(statusBadge);
      row.append(statusCell);

      const actionsCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "history-actions";
      const detailsButton = document.createElement("button");
      detailsButton.type = "button";
      detailsButton.className = "history-action";
      detailsButton.dataset.orderId = String(order.id);
      detailsButton.setAttribute(
        "aria-label",
        `Ver detalhes do pedido ${getOrderNumber(order)}`,
      );

      const eyeIcon = document.createElement("img");
      eyeIcon.src = "../../assets/icons/visibility_24dp_FFFFFF_FILL0_wght400_GRAD0_opsz24.svg";
      eyeIcon.alt = "";
      eyeIcon.setAttribute("aria-hidden", "true");
      detailsButton.append(eyeIcon);
      actions.append(detailsButton);
      actionsCell.append(actions);
      row.append(actionsCell);
      historyBody.append(row);
    });
  }

  const shownEnd = Math.min(startIndex + pageSize, filteredOrders.length);
  historyCount.textContent = `Mostrando ${
    filteredOrders.length === 0 ? 0 : startIndex + 1
  } a ${shownEnd} de ${filteredOrders.length} pedidos`;
  renderPagination(pageCount);
};

const openOrderDetails = (order) => {
  historyDialog.querySelector("#historyDialogTitle").textContent =
    `Pedido ${getOrderNumber(order)}`;
  historyDetails.replaceChildren();

  const details = [
    ["Mesa", String(order.mesa?.numero ?? "Não informada")],
    ["Data e hora", formatOrderDate(getOrderDate(order))],
    ["Total", formatTotal(order.total)],
    [
      "Status",
      getCanonicalStatus(order.estado ?? order.status) === "CONCLUIDO"
        ? "Concluído"
        : "Cancelado",
    ],
  ];

  details.forEach(([label, value]) => {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    historyDetails.append(term, description);
  });

  historyDialog.showModal();
};

const loadOrders = async () => {
  refreshButton.disabled = true;
  refreshButton.setAttribute("aria-busy", "true");
  historyBody.replaceChildren();
  const loadingRow = document.createElement("tr");
  const loadingCell = addCell(loadingRow, "Carregando pedidos...", "history-empty");
  loadingCell.colSpan = 5;
  historyBody.append(loadingRow);

  try {
    historyOrders = await fetchHistoricoPedidos();
    if (!Array.isArray(historyOrders)) {
      throw new Error("A resposta da API de pedidos é inválida.");
    }
    currentPage = 1;
    renderOrders();
  } catch (error) {
    historyBody.replaceChildren();
    const errorRow = document.createElement("tr");
    const errorCell = addCell(
      errorRow,
      "Não foi possível carregar o histórico. Tente novamente.",
      "history-empty",
    );
    errorCell.colSpan = 5;
    historyBody.append(errorRow);
    historyCount.textContent = "";
    historyPagination.replaceChildren();
    console.error("Erro ao carregar o histórico de pedidos:", error);
  } finally {
    refreshButton.disabled = false;
    refreshButton.removeAttribute("aria-busy");
  }
};

historySearch.addEventListener("input", () => {
  currentPage = 1;
  renderOrders();
});

periodFilter.addEventListener("change", () => {
  currentPage = 1;
  renderOrders();
});

statusFilter.addEventListener("change", () => {
  currentPage = 1;
  renderOrders();
});

historyPagination.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-page]");
  if (!button || button.disabled) return;

  currentPage = Number(button.dataset.page);
  renderOrders();
});

historyBody.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-order-id]");
  if (!button) return;

  button.disabled = true;
  try {
    const order = await fetchPedidoPorId(button.dataset.orderId);
    openOrderDetails(order);
  } catch (error) {
    console.error("Erro ao carregar detalhes do pedido:", error);
  } finally {
    button.disabled = false;
  }
});

refreshButton.addEventListener("click", loadOrders);

document.querySelector("#closeHistoryDialog").addEventListener("click", () => {
  historyDialog.close();
});

loadOrders();