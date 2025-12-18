import { db } from "../config/db.js";

/* =====================================================
   GET ALL PRODUCTS (WITHOUT PAGINATION)
===================================================== */
export async function getAllProducts(filters = {}) {
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  if (filters.search) {
    sql += " AND name LIKE ?";
    params.push(`%${filters.search}%`);
  }

  if (filters.category) {
    sql += " AND category = ?";
    params.push(filters.category);
  }

  if (filters.minPrice) {
    sql += " AND price >= ?";
    params.push(filters.minPrice);
  }

  if (filters.maxPrice) {
    sql += " AND price <= ?";
    params.push(filters.maxPrice);
  }

  sql += " ORDER BY id DESC"; // DEFAULT SORT

  const [rows] = await db.query(sql, params);
  return rows;
}

/* =====================================================
   GET ONE PRODUCT BY ID
===================================================== */
export async function getProductById(id) {
  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
  return rows[0];
}

/* =====================================================
   CREATE PRODUCT
===================================================== */
export async function createProduct(product) {
  const { name, price, stock, category } = product;

  const [result] = await db.query(
    "INSERT INTO products (name, price, stock, category) VALUES (?, ?, ?, ?)",
    [name, price, stock, category]
  );

  return { id: result.insertId, ...product };
}

/* =====================================================
   UPDATE PRODUCT
===================================================== */
export async function updateProduct(id, data) {
  const fields = [];
  const values = [];

  for (const key in data) {
    fields.push(`${key} = ?`);
    values.push(data[key]);
  }

  if (fields.length === 0) return null;

  values.push(id);

  const sql = `UPDATE products SET ${fields.join(", ")} WHERE id = ?`;

  const [result] = await db.query(sql, values);

  return result.affectedRows > 0;
}

/* =====================================================
   DELETE PRODUCT
===================================================== */
export async function deleteProduct(id) {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

/* =====================================================
   PAGINATION + SEARCH + FILTERS + SORT
===================================================== */
export async function getProductsPaginated({
  page,
  limit,
  search,
  category,
  minPrice,
  maxPrice,
  sort,
}) {
  let sql = "SELECT * FROM products WHERE 1=1";
  const params = [];

  // SEARCH
  if (search) {
    sql += " AND name LIKE ?";
    params.push(`%${search}%`);
  }

  // CATEGORY
  if (category) {
    sql += " AND category LIKE ?";
    params.push(`%${category}%`);
  }

  // PRICE
  if (minPrice) {
    sql += " AND price >= ?";
    params.push(minPrice);
  }

  if (maxPrice) {
    sql += " AND price <= ?";
    params.push(maxPrice);
  }

  // SORT
  let orderBy = "ORDER BY id DESC"; // default newest first

  if (sort === "asc") {
    orderBy = "ORDER BY name ASC";
  } else if (sort === "desc") {
    orderBy = "ORDER BY name DESC";
  }

  // ADD ORDER BY ONLY ONCE
  sql += ` ${orderBy}`;

  // PAGINATION
  sql += " LIMIT ? OFFSET ?";
  params.push(limit);
  params.push((page - 1) * limit);

  const [rows] = await db.query(sql, params);

  return rows; // MUST return array
}
