import { fetchProdutos } from "./api.js";

export async function getProducts() {
  return await fetchProdutos();
}