const API_URL = "http://localhost:8080/api";

// ==========================================
// PRODUTOS
// ==========================================
export async function fetchProdutos() {
  const res = await fetch(`${API_URL}/produtos`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function fetchProdutoPorId(id) {
  const res = await fetch(`${API_URL}/produtos/${id}`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function criarProduto(produto) {
  const res = await fetch(`${API_URL}/produtos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function atualizarProduto(id, produto) {
  const res = await fetch(`${API_URL}/produtos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(produto),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function deletarProduto(id) {
  const res = await fetch(`${API_URL}/produtos/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return;
}

// ==========================================
// MESAS
// ==========================================
export async function fetchMesas() {
  const res = await fetch(`${API_URL}/mesas`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function criarMesa(numero) {
  const res = await fetch(`${API_URL}/mesas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numero }),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function abrirMesa(numero) {
  const res = await fetch(`${API_URL}/mesas/${numero}/abrir`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function fecharMesa(numero) {
  const res = await fetch(`${API_URL}/mesas/${numero}/fechar`, {
    method: "POST",
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

// ==========================================
// PEDIDOS
// ==========================================
export async function fetchPedidos() {
  const res = await fetch(`${API_URL}/pedidos`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function fetchPedidoPorId(id) {
  const res = await fetch(`${API_URL}/pedidos/${id}`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function criarPedido(pedido) {
  const res = await fetch(`${API_URL}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pedido),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function atualizarStatusPedido(id, estado) {
  const res = await fetch(`${API_URL}/pedidos/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado }),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

export async function fetchHistoricoPedidos() {
  const res = await fetch(`${API_URL}/pedidos/historico`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}

// ==========================================
// AUTH
// ==========================================
export async function loginAdmin(email, senha) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}