const products = [
  // ==========================================
  // ENTRADAS
  // ==========================================
  {
    id: 1,
    nome: "Bruschetta Italiana",
    descricao: "Pão tostado com tomate, manjericão fresco e azeite.",
    preco: 3500.0,
    categoria: "Entradas",
    imagemUrl:
      "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=500&q=80",
    disponivel: true,
  },
  {
    id: 2,
    nome: "Bolinhas de Queijo",
    descricao: "Deliciosas bolinhas de queijo fritas, crocantes por fora.",
    preco: 2500.0,
    categoria: "Entradas",
    imagemUrl:
      "https://images.unsplash.com/photo-1541529086526-db283c563270?w=500&q=80",
    disponivel: true,
  },
  {
    id: 3,
    nome: "Asas de Frango",
    descricao: "Asas de frango marinadas e grelhadas com molho picante.",
    preco: 4500.0,
    categoria: "Entradas",
    imagemUrl:
      "https://images.unsplash.com/photo-1524114664604-cd8133cd67f5?w=500&q=80",
    disponivel: true,
  },
  {
    id: 4,
    nome: "Salada Caesar",
    descricao: "Alface romana, croutons, queijo parmesão e molho Caesar.",
    preco: 4000.0,
    categoria: "Entradas",
    imagemUrl:
      "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=500&q=80",
    disponivel: true,
  },

  // ==========================================
  // GRELHADOS
  // ==========================================
  {
    id: 5,
    nome: "Carne mal passada",
    descricao:
      "Bife de vaca grelhado no ponto, acompanhado de batatas rústicas.",
    preco: 10000.0,
    categoria: "Grelhados",
    imagemUrl:
      "https://images.unsplash.com/photo-1544025162-831e3d36ca5a?w=500&q=80",
    disponivel: true,
  },
  {
    id: 6,
    nome: "Frango Grelhado",
    descricao: "Peito de frango grelhado com ervas e legumes salteados.",
    preco: 7500.0,
    categoria: "Grelhados",
    imagemUrl:
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500&q=80",
    disponivel: true,
  },
  {
    id: 7,
    nome: "Salmão Grelhado",
    descricao: "Lombo de salmão fresco grelhado, servido com espargos.",
    preco: 12000.0,
    categoria: "Grelhados",
    imagemUrl:
      "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500&q=80",
    disponivel: true,
  },
  {
    id: 8,
    nome: "Costeletas de Porco",
    descricao: "Costeletas suculentas com molho barbecue e batata doce.",
    preco: 8500.0,
    categoria: "Grelhados",
    imagemUrl:
      "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=500&q=80",
    disponivel: true,
  },

  // ==========================================
  // SOBREMESAS
  // ==========================================
  {
    id: 9,
    nome: "Doce de peixe",
    descricao: "Sobremesa da casa com toque especial do chef.",
    preco: 7000.0,
    categoria: "Sobremesa",
    imagemUrl:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=500&q=80",
    disponivel: true,
  },
  {
    id: 10,
    nome: "Cheesecake de Frutos Vermelhos",
    descricao: "Fatia cremosa com calda de frutos vermelhos frescos.",
    preco: 4500.0,
    categoria: "Sobremesa",
    imagemUrl:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500&q=80",
    disponivel: true,
  },
  {
    id: 11,
    nome: "Brownie com Gelado",
    descricao: "Brownie de chocolate quente servido com gelado de baunilha.",
    preco: 5000.0,
    categoria: "Sobremesa",
    imagemUrl:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80",
    disponivel: true,
  },
  {
    id: 12,
    nome: "Petit Gâteau",
    descricao: "Bolo de chocolate com interior derretido e frutos silvestres.",
    preco: 5500.0,
    categoria: "Sobremesa",
    imagemUrl:
      "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=500&q=80",
    disponivel: true,
  },

  // ==========================================
  // BEBIDAS
  // ==========================================
  {
    id: 13,
    nome: "Sumo de Laranja Natural",
    descricao: "Sumo espremido na hora, 300ml.",
    preco: 2000.0,
    categoria: "Bebida",
    imagemUrl:
      "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500&q=80",
    disponivel: true,
  },
  {
    id: 14,
    nome: "Limonada com Menta",
    descricao: "Bebida refrescante de limão com folhas de menta fresca.",
    preco: 2500.0,
    categoria: "Bebida",
    imagemUrl:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&q=80",
    disponivel: true,
  },
  {
    id: 15,
    nome: "Coca-Cola",
    descricao: "Lata de 330ml bem gelada.",
    preco: 1500.0,
    categoria: "Bebida",
    imagemUrl:
      "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80",
    disponivel: true,
  },
  {
    id: 16,
    nome: "Café Expresso",
    descricao: "Café puro e encorpado, extraído na hora.",
    preco: 1000.0,
    categoria: "Bebida",
    imagemUrl:
      "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&q=80",
    disponivel: true,
  },
];
let cart = [];

const categoriesSection = document.querySelector("#categories");
const bntFilters = document.querySelectorAll(".btnfilter");

bntFilters.forEach((btn) => {
  btn.addEventListener("click", () => {
    // Remove a classe 'ativo' de todos os botões
    bntFilters.forEach((b) => b.classList.remove("ativo"));
    // Adiciona a classe 'ativo' ao botão clicado
    btn.classList.add("ativo");

    const categoria = btn.dataset.categoria;

    filterProducts(categoria);
  });
});

//Funcão para renderizar os produtos
const renderProducts = (products) => {
  categoriesSection.innerHTML = ""; // Limpa a seção antes de renderizar os produtos

  if (products.length === 0) {
    categoriesSection.innerHTML = "<p>Nenhum produto encontrado.</p>";
    return;
  }
  products.forEach((p) => {
    const productCard = document.createElement("div");
    productCard.classList.add("product-card");

    productCard.setAttribute("data-categoria", p.categoria);

    productCard.innerHTML = `
  <div class="img-container">
    <img src="${p.imagemUrl}" alt="${p.nome}" />
    <span class="badge">${p.categoria}</span>
  </div>
  
  <div class="card-info">
    <h3>${p.nome}</h3>
    
    <div class="card-footer">
      <span class="preco">${p.preco} Kz</span>
      <button class="btn-add">+</button>
    </div>
  </div>
`;

    productCard.querySelector(".btn-add").addEventListener("click", () => {
      addToCart(p);
    });
    
    categoriesSection.appendChild(productCard);
  });
};

//Funcão para filtrar os produtos
const filterProducts = (category) => {
  if (category === "Todos") {
    renderProducts(products);
  } else {
    const filteredProducts = products.filter(
      (product) => product.categoria === category,
    );
    renderProducts(filteredProducts);
  }
};

//Função para adicionar no carrinho
const addToCart = (product) => {
  cart = [...cart, product];
  console.log(cart);
};

renderProducts(products);
