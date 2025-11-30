import { Link, Outlet } from "react-router-dom";
import { articles } from "../data/articles";

export default function Articles() {
  return (
    <div
      style={{
        display: "flex",
        gap: "20px",
        padding: "20px",
      }}
    >
      {/* ------- COLONNE GAUCHE : LISTE DES ARTICLES ------- */}
      <div style={{ width: "30%" }}>
        <h2>Articles</h2>
        <ul>
          {articles.map((article) => (
            <li key={article.id} style={{ marginBottom: "8px" }}>
              <Link
                to={`/articles/${article.id}`}
                style={{ textDecoration: "underline", color: "#1d4ed8" }}
              >
                {article.titre}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* ------- COLONNE DROITE : DETAILS VIA OUTLET ------- */}
      <div style={{ flex: 1 }}>
        <h2>Détail de l'article</h2>
        <Outlet />
      </div>
    </div>
  );
}
