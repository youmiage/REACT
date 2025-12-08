import express from "express";
import { getProducts, getProduct } from "../controllers/products.controller.js";
import { addProduct } from "../controllers/products.controller.js";
import { editProduct } from "../controllers/products.controller.js";
import { removeProduct } from "../controllers/products.controller.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProduct);
router.post("/", addProduct);
router.patch("/:id", editProduct);
router.delete("/:id", removeProduct);

export default router;


