import { loginAdmin } from "../../shared/js/api.js";
import { getAdminSession, saveAdminSession } from "../../shared/js/admin-auth.js";

const loginForm = document.querySelector("#adminLoginForm");
const emailInput = document.querySelector("#admin-email");
const passwordInput = document.querySelector("#admin-password");
const rememberInput = document.querySelector("input[name='remember-me']");
const submitButton = loginForm?.querySelector("button[type='submit']");
const message = document.querySelector("#adminLoginMessage");
const passwordVisibility = document.querySelector(".password-visibility");

if (
  !(loginForm instanceof HTMLFormElement) ||
  !(emailInput instanceof HTMLInputElement) ||
  !(passwordInput instanceof HTMLInputElement) ||
  !(rememberInput instanceof HTMLInputElement) ||
  !(submitButton instanceof HTMLButtonElement) ||
  !message
) {
  throw new Error("Não foi possível inicializar o login administrativo.");
}

if (getAdminSession()) {
  window.location.replace("index.html");
}

passwordVisibility?.addEventListener("click", () => {
  passwordInput.type = passwordInput.type === "password" ? "text" : "password";
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.hidden = true;
  submitButton.disabled = true;

  try {
    const admin = await loginAdmin(emailInput.value.trim(), passwordInput.value);
    saveAdminSession(admin, rememberInput.checked);
    sessionStorage.setItem("psgAdminWelcomePending", "true");
    window.location.replace("index.html");
  } catch (error) {
    console.error("Erro no login administrativo:", error);
    message.textContent = "E-mail ou senha inválidos.";
    message.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});
