import { useState } from "react";
import productApi from "../services/productApi";

export default function ProductItem({ product, onDelete, onUpdate }) {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: product.name,
    price: product.price,
    stock: product.stock,
    category: product.category
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    productApi
      .updateProduct(product.id, {
        name: form.name,
        price: Number(form.price),
        stock: Number(form.stock),
        category: form.category
      })
      .then(() => {
        setEditMode(false);
        onUpdate(); // recharge la liste
      })
      .catch(err => console.error(err));
  };

  const handleDelete = () => {
    productApi.deleteProduct(product.id)
      .then(() => onDelete())
      .catch(err => console.error(err));
  };


  return (
    <li className="border-b py-2">

      {/* MODE AFFICHAGE */}
      {!editMode && (
        <div className="flex justify-between items-center">
          <span>
            <strong>{product.name}</strong> —  
            <span className="text-green-600">{product.price} DH</span> —  
            Stock: {product.stock}  
            — Catégorie: {product.category}
          </span>

          <div className="flex gap-2">
            <button
              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
              onClick={() => setEditMode(true)}
            >
              Modifier
            </button>

            <button
              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
              onClick={handleDelete}
            >
              Supprimer
            </button>
          </div>
        </div>
      )}

      {/* MODE ÉDITION */}
      {editMode && (
        <div className="space-y-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
          <input
            name="stock"
            value={form.stock}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            className="border p-1 rounded w-full"
          />

          <div className="flex gap-2">
            <button
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
              onClick={handleSave}
            >
              Enregistrer
            </button>

            <button
              className="px-3 py-1 bg-gray-400 text-white rounded hover:bg-gray-500"
              onClick={() => setEditMode(false)}
            >
              Annuler
            </button>
          </div>
        </div>
      )}

    </li>
  );
}
