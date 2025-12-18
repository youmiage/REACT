import { useState } from "react";
import productApi from "../services/productApi";

export default function AddProduct({ onProductAdded }) {

  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    productApi
      .createProduct({
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category
      })
      .then(() => {
        onProductAdded(); // recharger la liste
        setForm({ name: "", price: "", stock: "", category: "" });
      })
      .catch(err => console.error(err));
  };

  return (
   <form onSubmit={handleSubmit} className="mb-6 space-y-3">

  <h3 className="text-xl font-semibold">Ajouter un produit</h3>

  <input
    name="name"
    placeholder="Nom du produit"
    value={form.name}
    onChange={handleChange}
    className="border p-2 w-full rounded"
    required
  />

  <input
    name="price"
    placeholder="Prix"
    value={form.price}
    onChange={handleChange}
    className="border p-2 w-full rounded"
    required
  />

  <input
    name="stock"
    placeholder="Stock"
    value={form.stock}
    onChange={handleChange}
    className="border p-2 w-full rounded"
    required
  />

  <input
    name="category"
    placeholder="Catégorie"
    value={form.category}
    onChange={handleChange}
    className="border p-2 w-full rounded"
    required
  />

  <button
    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
  >
    Ajouter
  </button>

</form>

  );
}
