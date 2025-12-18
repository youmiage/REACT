import ProductList from "./components/ProductList";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-center mb-8">
        Gestion des produits
      </h1>

      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow">
        <ProductList />
      </div>
    </div>
  );
}
