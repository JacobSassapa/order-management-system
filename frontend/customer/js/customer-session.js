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

  const tableExists = tables.some(
    (table) => Number(table.numero) === tableNumber,
  );
  if (!tableExists) {
    localStorage.removeItem("mesaAtual");
  }

  return tableExists;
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
