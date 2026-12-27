const API_URL = "http://localhost:8080/api";

export async function fetchProdutos() {
  const res = await fetch(`${API_URL}/produtos`);
  if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
  return await res.json();
}