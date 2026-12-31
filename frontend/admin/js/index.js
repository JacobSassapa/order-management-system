import { requireAdminAuth } from "../../shared/js/admin-auth.js";
import { getProducts } from "../../shared/js/products.js";
import { fetchMesas, fetchPedidos } from "../../shared/js/api.js";

const admin = requireAdminAuth();

const welcomeTitle = document.querySelector("#welcomeSection h1");
if (admin && welcomeTitle) {
  welcomeTitle.textContent = `Bem-vindo, ${admin.nome || "Administrador"}`;

  if (sessionStorage.getItem("psgAdminWelcomePending") === "true") {
    sessionStorage.removeItem("psgAdminWelcomePending");
    window.Swal.fire({
      icon: "success",
      title: `Bem-vindo, ${admin.nome || "Administrador"}!`,
      text: "Login administrativo realizado com sucesso.",
      confirmButtonText: "Entrar no painel",
      confirmButtonColor: "#713412",
      timer: 5000,
      timerProgressBar: true,
    });
  }
}

const summaryElements = {
  recentOrders: document.querySelector('[data-summary="recentOrders"]'),
  totalTables: document.querySelector('[data-summary="totalTables"]'),
  totalPlates: document.querySelector('[data-summary="totalPlates"]'),
  ordersInProgress: document.querySelector('[data-summary="ordersInProgress"]'),
};
const summaryStatus = document.querySelector("#summaryStatus");
const recentPlatesGrid = document.querySelector("#recentPlatesGrid");
const recentPlatesEmpty = document.querySelector("#recentPlatesEmpty");
const recentOrdersBody = document.querySelector("#recentOrdersBody");
const tableStatusElements = {
  livre: document.querySelector('[data-table-status="livre"]'),
  ocupada: document.querySelector('[data-table-status="ocupada"]'),
};

if (
  Object.values(summaryElements).some((element) => !element) ||
  Object.values(tableStatusElements).some((element) => !element) ||
  !summaryStatus ||
  !recentPlatesGrid ||
  !recentPlatesEmpty ||
  !recentOrdersBody
) {
  throw new Error("Não foi possível inicializar o painel principal.");
}

const getProductCreationTime = (product) => {
  const creationDate = product.createdAt ?? product.created_at;
  const timestamp = creationDate ? Date.parse(creationDate) : Number.NaN;
  return Number.isFinite(timestamp) ? timestamp : Number(product.id) || 0;
};

const getOrderCreationTime = (order) => {
  const creationDate =
    order.dataHora ?? order.createdAt ?? order.created_at ?? order.date;
  const timestamp = creationDate ? Date.parse(creationDate) : Number.NaN;
  return Number.isFinite(timestamp) ? timestamp : Number(order.id) || 0;
};

const getDashboardSummary = async () => {
  const [products, tables, orders] = await Promise.all([
    getProducts(),
    fetchMesas(),
    fetchPedidos(),
  ]);
  const tableStatusCounts = {
    livre: 0,
    ocupada: 0,
  };
  tables.forEach((table) => {
    const status = String(table.estado ?? "").toLocaleLowerCase("pt");
    if (status in tableStatusCounts) {
      tableStatusCounts[status] += 1;
    }
  });
  const inProgressStatuses = new Set(["ABERTO", "EM_PREPARO", "PRONTO"]);

  return {
    recentOrders: Math.min(orders.length, 5),
    totalTables: tables.length,
    totalPlates: products.length,
    ordersInProgress: orders.filter((order) =>
      inProgressStatuses.has(order.estado),
    ).length,
    tableStatusCounts,
    latestOrders: [...orders]
      .sort(
        (first, second) =>
          getOrderCreationTime(second) - getOrderCreationTime(first),
      )
      .slice(0, 5),
    latestPlates: [...products]
      .sort(
        (first, second) =>
          getProductCreationTime(second) - getProductCreationTime(first),
      )
      .slice(0, 4),
  };
};

const formatTotal = (total) => {
  const amount = Number(total);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("O valor do pedido ou prato é inválido.");
  }

  return `${new Intl.NumberFormat("pt-PT", {
    maximumFractionDigits: 0,
  }).format(amount)} Kz`;
};

const formatProductPrice = (price) => {
  const amount = Number(price);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("O preço do prato é inválido.");
  }

  return `${new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 0,
  }).format(amount)} Kz`;
};

const formatOrderDate = (date) => {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("A data do pedido é inválida.");
  }

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
  }).format(parsedDate);
};

const renderDashboardSummary = (summary) => {
  Object.entries(summaryElements).forEach(([key, element]) => {
    const value = summary[key];
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new Error(`Valor inválido para o resumo "${key}".`);
    }

    element.textContent = new Intl.NumberFormat("pt-PT").format(value);
  });
};

const renderTableStatusCounts = (counts) => {
  Object.entries(tableStatusElements).forEach(([status, element]) => {
    const count = counts[status];
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error(`Contagem inválida para mesas "${status}".`);
    }

    element.textContent = new Intl.NumberFormat("pt-PT").format(count);
  });
};

const renderRecentOrders = (orders) => {
  if (!Array.isArray(orders)) {
    throw new Error("A lista de pedidos recentes é inválida.");
  }

  recentOrdersBody.replaceChildren();
  const statusStyles = {
    ABERTO: ["Pendente", "status-open"],
    EM_PREPARO: ["Em Preparação", "status-preparing"],
    PRONTO: ["Em Entrega", "status-delivery"],
    ENTREGUE: ["Entregue", "status-completed"],
    CANCELADO: ["Cancelado", "status-canceled"],
  };

  const latestOrders = [...orders]
    .sort(
      (first, second) => getOrderCreationTime(second) - getOrderCreationTime(first),
    )
      .slice(0, 5);

  if (latestOrders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.className = "dashboard-empty";
    cell.colSpan = 5;
    cell.textContent = "Nenhum pedido recente.";
    row.append(cell);
    recentOrdersBody.append(row);
    return;
  }

  latestOrders.forEach((order) => {
    const row = document.createElement("tr");
    const codeCell = document.createElement("td");
    const tableCell = document.createElement("td");
    const dateCell = document.createElement("td");
    const totalCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");
    const orderStatus = order.estado ?? order.status;
    const status = statusStyles[orderStatus] ?? [
      orderStatus ?? "Desconhecido",
      "status-unknown",
    ];
    const orderCode = order.code ?? order.codigo ?? `#PED${order.id}`;
    const tableNumber = order.mesa?.numero ?? order.tableNumber ?? order.table;

    codeCell.className = "order-code";
    codeCell.textContent = String(orderCode);
    tableCell.textContent =
      tableNumber === undefined || tableNumber === null
        ? "—"
        : `Mesa ${tableNumber}`;
    dateCell.textContent = formatOrderDate(
      order.dataHora ?? order.createdAt ?? order.created_at ?? order.date,
    );
    totalCell.textContent = formatTotal(Number(order.total));
    statusBadge.className = `dashboard-order-status ${status[1]}`;
    statusBadge.textContent = status[0];
    statusCell.append(statusBadge);
    row.append(codeCell, tableCell, dateCell, totalCell, statusCell);
    recentOrdersBody.append(row);
  });
};

const renderRecentPlates = (plates) => {
  if (!Array.isArray(plates)) {
    throw new Error("A lista de pratos recentes é inválida.");
  }

  recentPlatesGrid.replaceChildren();
  recentPlatesEmpty.hidden = plates.length > 0;

  plates.slice(0, 4).forEach((product) => {
    const card = document.createElement("article");
    card.className = "plate-card";

    const image = document.createElement("img");
    image.className = "plate-card-image";
    image.src = product.imagemUrl || "../../assets/images/rice-plate.jpg";
    image.alt = product.nome;
    image.addEventListener(
      "error",
      () => {
        image.src = "../../assets/images/rice-plate.jpg";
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
    price.textContent = formatProductPrice(product.preco);

    const availability = document.createElement("span");
    availability.className = "plate-availability";
    availability.textContent = product.disponivel
      ? "Disponível"
      : "Indisponível";
    if (!product.disponivel) {
      availability.classList.add("is-unavailable");
    }

    footer.append(price, availability);
    content.append(name, footer);
    card.append(image, content);
    recentPlatesGrid.append(card);
  });
};

const loadDashboardSummary = async () => {
  try {
    const summary = await getDashboardSummary();
    renderDashboardSummary(summary);
    renderTableStatusCounts(summary.tableStatusCounts);
    renderRecentOrders(summary.latestOrders);
    renderRecentPlates(summary.latestPlates);
  } catch (error) {
    summaryStatus.hidden = false;
    summaryStatus.textContent = "Não foi possível carregar o resumo do painel.";
    console.error("Erro ao carregar o resumo do painel:", error);
  }
};

loadDashboardSummary();