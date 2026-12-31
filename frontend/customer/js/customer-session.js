import { fetchMesas } from "../../shared/js/api.js";

export const verifyCurrentTable = async () => {
  const tableNumber = Number(localStorage.getItem("mesaAtual"));
  if (!Number.isSafeInteger(tableNumber) || tableNumber < 1) {
    localStorage.removeItem("mesaAtual");
    return false;
  }

  const tables = await fetchMesas();
  if (!Array.isArray(tables)) {
    throw new Error("A resposta da API de mesas é inválida.");
  }

  const currentTable = tables.find(
    (table) => Number(table.numero) === tableNumber,
  );
  const isTableOccupied =
    currentTable &&
    String(currentTable.estado).toLocaleUpperCase("pt") === "OCUPADA";

  if (!isTableOccupied) {
    localStorage.removeItem("mesaAtual");
  }

  return isTableOccupied;
};

let tableSessionCheckStarted = false;

export const startCurrentTableSessionCheck = () => {
  if (tableSessionCheckStarted) return;
  tableSessionCheckStarted = true;

  const checkSession = async () => {
    try {
      const hasCurrentTable = await verifyCurrentTable();
      if (!hasCurrentTable && localStorage.getItem("mesaAtual") === null) {
        window.location.replace("login.html");
      }
    } catch (error) {
      console.error("Erro ao verificar sessão da mesa:", error);
    }
  };

  window.addEventListener("focus", checkSession);
  window.setInterval(checkSession, 10000);
};

export const showTableVerificationError = () => {
  const page = document.createElement("main");
  page.className = "customer-session-error";

  const heading = document.createElement("h1");
  heading.textContent = "Não foi possível verificar a mesa";

  const message = document.createElement("p");
  message.textContent =
    "Verifique a ligação ao servidor e tente novamente.";

  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.textContent = "Tentar novamente";
  retryButton.addEventListener("click", () => window.location.reload());

  page.append(heading, message, retryButton);
  document.body.replaceChildren(page);
  document.body.classList.remove("customer-session-pending");
}
