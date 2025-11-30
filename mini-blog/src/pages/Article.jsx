import { useParams, Link, useNavigate } from "react-router-dom";
import { articles } from "../data/articles";
import { useState } from "react";

export default function Article() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Conversion id → nombre
  const article = articles.find((a) => a.id === Number(id));

  // State pour afficher tout le contenu
  const [showFull, setShowFull] = useState(false);

  // Si article introuvable
  if (!article) {
    return (
      <div>
        <h2>Article introuvable</h2>
        <button onClick={() => navigate("/articles", { replace: true })}>
          Retour aux articles
        </button>
      </div>
    );
  }

  const isLong = article.contenu.length > 80;
  const displayedText = showFull
    ? article.contenu
    : isLong
    ? article.contenu.slice(0, 80) + "..."
    : article.contenu;

  return (
    <div>
      <h2>{article.titre}</h2>
      <p>{displayedText}</p>

      {/* Bouton Lire plus (visible seulement si texte long) */}
      {!showFull && isLong && (
        <button onClick={() => setShowFull(true)}>Lire plus</button>
      )}

      <br /><br />

      {/* Lien vers les commentaires */}
      <Link to={`/articles/${article.id}/comments`}>
        Voir les commentaires
      </Link>
    </div>
  );
}
