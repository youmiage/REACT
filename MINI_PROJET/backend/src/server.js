import express from "express";
import cors from "cors";
import "./config/db.js";
import productsRouter from "./routes/products.routes.js";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Route test
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", productsRouter);

// Démarrer le serveur
const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
