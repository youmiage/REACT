import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api/products", // ton backend
});

// GET all products
export function fetchProducts(params = {}) {
  return api.get("/", { params });
}

// GET single product
export function fetchProductById(id) {
  return api.get(`/${id}`);
}

// POST create product
export function createProduct(data) {
  return api.post("/", data);
}

// PATCH update product
export function updateProduct(id, data) {
  return api.patch(`/${id}`, data);
}

// DELETE product
export function deleteProduct(id) {
  return api.delete(`/${id}`);
}

export default {
  fetchProducts,
  fetchProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
