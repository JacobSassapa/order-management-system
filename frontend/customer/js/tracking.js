import { fetchPedidos } from "../../shared/js/api.js";
import {
  showTableVerificationError,
  verifyCurrentTable,
} from "./customer-session.js";

const progressBar = document.querySelector(".progress-bar");
const stages = [...document.querySelectorAll(".timeline li")];
const title = document.querySelector("#status-title");
const description = document.querySelector("#status-description");
const orderInput = document.querySelector("#orderSearchInput");
const consultButton = document.querySelector("#btnConsult");

const statusStages = {
  ABERTO: 0,
  EM_PREPARO: 1,
  PRONTO: 2,
  ENTREGUE: 3,
};
const statusLabels = [
  "Pedido Recebido",
  "Pedido em Preparação",
  "Pedido em Entrega",
  "Pedido Entregue",
];
const statusDescriptions = [
  "Recebemos o seu pedido com sucesso!",
  "Estamos preparando o seu pedido com todo o cuidado.",
  "O seu pedido está a caminho!",
  "O seu pedido foi entregue. Bom apetite!",
];

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const formatTotal = (value) =>
  `${new Intl.NumberFormat("pt-PT", {
    maximumFractionDigits: 0,
  }).format(Number(value))} Kz`;

const renderOrder = (order) => {
  const orderStatus = String(order.estado ?? "").toUpperCase();
  const currentStage = statusStages[orderStatus];
  const isCancelled = orderStatus === "CANCELADO";

  title.textContent = isCancelled
    ? "Pedido cancelado"
    : statusLabels[currentStage] ?? "Estado desconhecido";
  description.textContent = isCancelled
    ? "Este pedido foi cancelado."
    : statusDescriptions[currentStage] ?? `Estado atual: ${orderStatus}`;

  const progress =
    isCancelled || currentStage === undefined
      ? 0
      : (currentStage + 1) / statusLabels.length;
  const circumference = 2 * Math.PI * 95;
  progressBar.style.strokeDashoffset = circumference * (1 - progress);

  stages.forEach((stage, index) => {
    stage.classList.remove("active", "completed", "pending");
    if (isCancelled || currentStage === undefined) {
      stage.classList.add("pending");
    } else if (index < currentStage) {
      stage.classList.add("completed");
    } else if (index === currentStage) {
      stage.classList.add("active");
    } else {
      stage.classList.add("pending");
    }

    const stageDate = stage.querySelector("p");
    stageDate.textContent =
      index === 0
        ? formatDate(order.dataHora)
        : !isCancelled && currentStage !== undefined && index <= currentStage
          ? "Etapa concluída"
          : "Aguardando atualização";
  });

  document.querySelector("#order-code").textContent = `#PED${order.id}`;
  document.querySelector("#order-date").textContent = formatDate(order.dataHora);
  document.querySelector("#order-table").textContent = String(
    order.mesa?.numero ?? "—",
  );
  document.querySelector("#order-total").textContent = formatTotal(order.total);
  document.querySelector("#order-items").textContent =
    order.itens
      ?.map(
        (item) =>
          `${item.produto?.nome ?? "Produto"} × ${item.quantidade ?? 0}`,
      )
      .join(", ") || "—";
};

const parseOrderId = (value) => {
  const normalized = value.trim().replace(/^#?(?:PED)?/i, "");
  const id = Number(normalized);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const loadOrder = async (value) => {
  const orderId = parseOrderId(value);
  if (orderId === null) {
    title.textContent = "Código de pedido inválido";
    description.textContent = "Introduza um número de pedido válido.";
    orderInput.focus();
    return;
  }

  consultButton.disabled = true;
  title.textContent = "A carregar pedido...";

  try {
    const orders = await fetchPedidos();
    if (!Array.isArray(orders)) {
      throw new Error("A resposta da API de pedidos é inválida.");
    }

    const order = orders.find((item) => Number(item.id) === orderId);
    if (!order) {
      title.textContent = "Pedido não encontrado";
      description.textContent = "Confirme o código e tente novamente.";
      return;
    }

    renderOrder(order);
  } catch (error) {
    console.error("Erro ao consultar pedido:", error);
    title.textContent = "Não foi possível consultar o pedido";
    description.textContent = "Verifique a ligação ao servidor e tente novamente.";
  } finally {
    consultButton.disabled = false;
  }
};

const initializeTracking = async () => {
  let hasCurrentTable;
  try {
    hasCurrentTable = await verifyCurrentTable();
  } catch (error) {
    console.error("Erro ao verificar a mesa atual:", error);
    showTableVerificationError();
    return;
  }

  if (!hasCurrentTable) {
    window.location.replace("login.html");
    return;
  }

  document.body.classList.remove("customer-session-pending");
  consultButton.addEventListener("click", () => loadOrder(orderInput.value));
  orderInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      loadOrder(orderInput.value);
    }
  });

  const requestedOrderId = new URLSearchParams(window.location.search).get(
    "pedido",
  );
  if (requestedOrderId) {
    orderInput.value = requestedOrderId;
    loadOrder(requestedOrderId);
  }
};

initializeTracking();
