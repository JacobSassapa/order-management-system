export const mountCustomerFooter = () => {
  const placeholder = document.querySelector("#customerFooter");
  if (!placeholder) return;

  placeholder.innerHTML = `
    <footer class="customer-footer">
      <div class="customer-footer-content">
        <section class="customer-footer-info">
          <span class="customer-footer-icon" aria-hidden="true">&#128339;</span>
          <div>
            <h2>Horário de funcionamento</h2>
            <p>Todos os dias das 11h às 22h</p>
          </div>
        </section>

        <section class="customer-footer-social">
          <h2>Siga-nos pelas plataformas</h2>
          <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <img src="../../assets/icons/whatsapp-brands-solid-full.svg" alt="" />
          </a>
          <a href="#" aria-label="Facebook">
            <img src="../../assets/icons/facebook-brands-solid-full.svg" alt="" />
          </a>
        </section>
      </div>
    </footer>
  `;
};
