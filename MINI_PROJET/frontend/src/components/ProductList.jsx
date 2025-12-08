import { useEffect, useState } from "react";
import productApi from "../services/productApi";
import ProductItem from "./ProductItem";
import AddProduct from "./AddProduct";

export default function ProductList() {
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const limit = 5;

  const loadProducts = () => {
    setLoading(true);

    productApi
      .fetchProducts({
        page,
        limit,
        search,
        category,
        minPrice,
        maxPrice,
        sort,
      })
      .then((res) => setProducts(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [page, search, category, minPrice, maxPrice, sort]);

  const handleSearch = () => {
    setPage(1);
  };

  return (
    <div className="space-y-6">

      {/* 🔍 BARRE DE RECHERCHE */}
      <div className="flex gap-2">
        <input
          className="border p-2 rounded w-full"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-blue-600 text-white px-4 rounded"
        >
          Rechercher
        </button>
      </div>

      {/* 🎛️ FILTRES */}
      <div className="flex gap-2">
        <input
          className="border p-2 rounded"
          placeholder="Catégorie"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="Prix min"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="Prix max"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />
        <button
          onClick={handleSearch}
          className="bg-green-600 text-white px-4 rounded"
        >
          Filtrer
        </button>
      </div>

      {/* TRI */}
      <div className="flex gap-2">
        <button
          onClick={() => setSort("asc")}
          className="bg-purple-600 text-white px-4 py-1 rounded"
        >
          Trier A → Z
        </button>
        <button
          onClick={() => setSort("desc")}
          className="bg-purple-800 text-white px-4 py-1 rounded"
        >
          Trier Z → A
        </button>
      </div>

      {/* FORMULAIRE AJOUT */}
      <AddProduct onProductAdded={loadProducts} />

      {/* LOADER */}
      {loading && (
        <div className="text-center text-gray-600 py-4 text-lg">
          Chargement...
        </div>
      )}

      {/* LISTE */}
      {!loading && (
        <ul className="space-y-2">
          {products.map((p) => (
            <ProductItem
              key={p.id}
              product={p}
              onDelete={loadProducts}
              onUpdate={loadProducts}
            />
          ))}
        </ul>
      )}

      {/* PAGINATION */}
      <div className="flex justify-center gap-3 pt-4">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="bg-gray-300 px-4 py-2 rounded disabled:opacity-50"
        >
          Précédent
        </button>

        <button
          onClick={() => setPage(page + 1)}
          className="bg-gray-300 px-4 py-2 rounded"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}
