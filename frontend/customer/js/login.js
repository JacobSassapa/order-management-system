import { abrirMesa, fetchMesas } from "../../shared/js/api.js";

const loginForm = document.querySelector(".login-card");
const tableCodeInput = document.querySelector("#table-code");
const loginMessage = document.querySelector("#login-message");
const loginButton = loginForm?.querySelector('button[type="submit"]');

if (
  !(loginForm instanceof HTMLFormElement) ||
  !(tableCodeInput instanceof HTMLInputElement) ||
  !loginMessage ||
  !(loginButton instanceof HTMLButtonElement)
) {
  throw new Error("Não foi possível inicializar o acesso do cliente.");
}

const parseTableNumber = (value) => {
  const match = value.trim().match(/^#?(\d+)(?:L)?$/i);
  if (!match) {
    return null;
  }

  const tableNumber = Number(match[1]);
  return Number.isSafeInteger(tableNumber) && tableNumber > 0
    ? tableNumber
    : null;
};

const restoreSavedTable = async () => {
  const storedTableNumber = Number(localStorage.getItem("mesaAtual"));
  if (!Number.isSafeInteger(storedTableNumber) || storedTableNumber < 1) {
    localStorage.removeItem("mesaAtual");
    return;
  }

  loginButton.disabled = true;
  try {
    const tables = await fetchMesas();
    if (!Array.isArray(tables)) {
      throw new Error("A resposta da API de mesas é inválida.");
    }

    if (tables.some((table) => Number(table.numero) === storedTableNumber)) {
      window.location.replace("index.html");
      return;
    }

    localStorage.removeItem("mesaAtual");
    loginMessage.textContent =
      "A mesa guardada já não existe. Digite o código de uma mesa disponível.";
    loginMessage.hidden = false;
  } catch (error) {
    console.error("Erro ao verificar a mesa guardada:", error);
    loginMessage.textContent =
      "Não foi possível verificar a mesa guardada. Verifique a ligação e tente novamente.";
    loginMessage.hidden = false;
  } finally {
    loginButton.disabled = false;
  }
};

restoreSavedTable();

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.hidden = true;
  loginButton.disabled = true;

  const tableNumber = parseTableNumber(tableCodeInput.value);
  if (tableNumber === null) {
    loginMessage.textContent = "Digite um código de mesa válido.";
    loginMessage.hidden = false;
    tableCodeInput.focus();
    loginButton.disabled = false;
    return;
  }

  try {
    const tables = await fetchMesas();
    if (!Array.isArray(tables)) {
      throw new Error("A resposta da API de mesas é inválida.");
    }

    const table = tables.find((item) => Number(item.numero) === tableNumber);
    if (!table) {
      throw new Error("Mesa não encontrada. Confirme o código e tente novamente.");
    }

    if (String(table.estado).toUpperCase() !== "LIVRE") {
      throw new Error("Esta mesa não está disponível. Chame um atendente.");
    }

    await abrirMesa(tableNumber);
    localStorage.setItem("mesaAtual", String(tableNumber));
    window.location.assign("index.html");
  } catch (error) {
    console.error("Erro ao abrir a mesa:", error);
    loginMessage.textContent =
      error instanceof Error
        ? error.message
        : "Não foi possível abrir a mesa. Tente novamente.";
    loginMessage.hidden = false;
  } finally {
    loginButton.disabled = false;
  }
});