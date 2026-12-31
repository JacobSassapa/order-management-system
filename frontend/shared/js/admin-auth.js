const ADMIN_SESSION_KEY = "psgAdminSession";

export const getAdminSession = () => {
  const storedSession =
    localStorage.getItem(ADMIN_SESSION_KEY) ??
    sessionStorage.getItem(ADMIN_SESSION_KEY);

  if (!storedSession) return null;

  try {
    return JSON.parse(storedSession);
  } catch {
    logoutAdmin();
    return null;
  }
};

export const saveAdminSession = (admin, remember) => {
  const session = JSON.stringify(admin);
  localStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem(ADMIN_SESSION_KEY);

  if (remember) {
    localStorage.setItem(ADMIN_SESSION_KEY, session);
  } else {
    sessionStorage.setItem(ADMIN_SESSION_KEY, session);
  }
};

export const logoutAdmin = () => {
  localStorage.removeItem(ADMIN_SESSION_KEY);
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
};

export const requireAdminAuth = () => {
  const admin = getAdminSession();
  if (!admin) {
    window.location.replace("login.html");
    return null;
  }

  const accountButton = document.querySelector("[data-admin-account]");
  if (accountButton instanceof HTMLButtonElement) {
    accountButton.replaceChildren();
    accountButton.classList.add("admin-account-button");

    const accountName = document.createElement("span");
    accountName.className = "admin-account-name";
    accountName.textContent = admin.nome || admin.email || "Admin";

    const logoutIcon = document.createElement("img");
    logoutIcon.src = "../../assets/icons/logout_24dp_FFFFFF_FILL0_wght400_GRAD0_opsz24.svg";
    logoutIcon.alt = "";
    logoutIcon.setAttribute("aria-hidden", "true");

    const logoutLabel = document.createElement("span");
    logoutLabel.className = "admin-logout-label";
    logoutLabel.textContent = "Sair";

    accountButton.append(accountName, logoutIcon, logoutLabel);
    accountButton.setAttribute("aria-label", `Sair da conta ${admin.email || "administrativa"}`);
    accountButton.title = "Sair da conta administrativa";
    accountButton.addEventListener("click", async () => {
      const result = await window.Swal.fire({
        icon: "question",
        title: "Terminar sessão?",
        text: "Será necessário iniciar sessão novamente para voltar ao painel.",
        showCancelButton: true,
        confirmButtonText: "Terminar sessão",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#713412",
        reverseButtons: true,
      });

      if (!result.isConfirmed) return;

      logoutAdmin();
      sessionStorage.removeItem("psgAdminWelcomePending");
      window.location.replace("login.html");
    });
  }

  return admin;
};
