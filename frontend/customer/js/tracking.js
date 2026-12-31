<<<<<<< HEAD
import { fetchPedidos } from "../../shared/js/api.js";
=======
import "../../shared/js/cart.js";
import { mountCustomerFooter } from "../../shared/js/customer-footer.js";
import {
  atualizarStatusPedido,
  fetchPedidoPorId,
} from "../../shared/js/api.js";
import {
  showTableVerificationError,
  startCurrentTableSessionCheck,
  verifyCurrentTable,
} from "./customer-session.js";
>>>>>>> e8f0f3398f0c72cddebafa58a7742a3f65a4b97b

const progressBar = document.querySelector(".progress-bar");
const stages = [...document.querySelectorAll(".timeline li")];
const title = document.querySelector("#status-title");
const description = document.querySelector("#status-description");
const orderInput = document.querySelector("#orderSearchInput");
const consultButton = document.querySelector("#btnConsult");
const cancelButton = document.querySelector("#btnCancelOrder");
let currentOrder = null;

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
  currentOrder = order;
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

  cancelButton.hidden = orderStatus !== "ABERTO";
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
    const order = await fetchPedidoPorId(orderId);
    const currentTable = Number(localStorage.getItem("mesaAtual"));

    if (Number(order.mesa?.numero) !== currentTable) {
      title.textContent = "Pedido não encontrado";
      description.textContent = "Confirme o código e tente novamente.";
      currentOrder = null;
      cancelButton.hidden = true;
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

consultButton.addEventListener("click", () => loadOrder(orderInput.value));
orderInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    loadOrder(orderInput.value);
  }
});

<<<<<<< HEAD
const requestedOrderId = new URLSearchParams(window.location.search).get("pedido");
if (requestedOrderId) {
  orderInput.value = requestedOrderId;
  loadOrder(requestedOrderId);
}
=======
  if (!hasCurrentTable) {
    window.location.replace("login.html");
    return;
  }

  document.body.classList.remove("customer-session-pending");
  startCurrentTableSessionCheck();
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

cancelButton.addEventListener("click", async () => {
  if (!currentOrder || String(currentOrder.estado).toUpperCase() !== "ABERTO") {
    return;
  }

  const result = await window.Swal.fire({
    icon: "warning",
    title: "Cancelar pedido?",
    text: "Esta ação não poderá ser desfeita.",
    showCancelButton: true,
    confirmButtonText: "Cancelar pedido",
    cancelButtonText: "Voltar",
    confirmButtonColor: "#713412",
    reverseButtons: true,
  });

  if (!result.isConfirmed) {
    return;
  }

  cancelButton.disabled = true;
  try {
    const cancelledOrder = await atualizarStatusPedido(
      currentOrder.id,
      "CANCELADO",
    );
    renderOrder(cancelledOrder);
  } catch (error) {
    console.error("Erro ao cancelar pedido:", error);
    await window.Swal.fire({
      icon: "error",
      title: "Não foi possível cancelar",
      text: "Tente novamente.",
      confirmButtonColor: "#713412",
    });
  } finally {
    cancelButton.disabled = false;
  }
});

mountCustomerFooter();
initializeTracking();
>>>>>>> e8f0f3398f0c72cddebafa58a7742a3f65a4b97b
