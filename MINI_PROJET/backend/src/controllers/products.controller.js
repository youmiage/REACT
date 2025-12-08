import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct 
} from "../models/products.model.js";
import { deleteProduct } from "../models/products.model.js";
import { getProductsPaginated } from "../models/products.model.js";


export async function getProducts(req, res) {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      page = 1,
      limit = 5,
      sort
    } = req.query;

    const products = await getProductsPaginated({
      page: Number(page),
      limit: Number(limit),
      search,
      category,
      minPrice,
      maxPrice,
      sort
    });

    res.json(products);

  } catch (error) {
    console.error("PAGINATION FILTER ERROR:", error);
    res.status(500).json({ error: "Server error" });
  }
}

export async function getProduct(req, res) {
  try {
    const id = req.params.id;
    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}
export async function addProduct(req, res) {
  try {
    const { name, price, stock, category } = req.body;

    // Validation basique
    if (!name || !price || stock === undefined || !category) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const product = await createProduct({ name, price, stock, category });
    res.status(201).json(product);

  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
}


export async function editProduct(req, res) {
  try {
    const id = req.params.id;
    const updates = req.body;

    const existing = await getProductById(id);
    if (!existing) {
      return res.status(404).json({ error: "Product not found" });
    }

    const ok = await updateProduct(id, updates);

    if (!ok) {
      return res.status(400).json({ error: "Invalid update" });
    }

    // retourner la version mise à jour
    const updated = await getProductById(id);
    res.json(updated);

  } catch (error) {
      console.error("PATCH ERROR:", error); 
    res.status(500).json({ error: "Server error" });
  }
}
// supprimer un produit 


export async function removeProduct(req, res) {
  try {
    const id = req.params.id;

    const existing = await getProductById(id);
    if (!existing) {
      return res.status(404).json({ error: "Product not found" });
    }

    const ok = await deleteProduct(id);
    if (!ok) {
      return res.status(400).json({ error: "Cannot delete product" });
    }

    res.status(204).send(); // No Content

  } catch (error) {
    console.error("DELETE ERROR:", error);
    res.status(500).json({ error: "Server error" });
  }
}

