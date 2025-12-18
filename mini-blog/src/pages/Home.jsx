import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Bienvenue sur le Mini-Blog</h1>
      <p>
        Ceci est une petite démonstration pour apprendre l’utilisation de
        <strong> React Router</strong>.
      </p>

      {/* Défi 2 : bouton pour aller vers les articles */}
      <button
        onClick={() => navigate("/articles")}
        style={{
          padding: "8px 16px",
          marginTop: "12px",
          cursor: "pointer",
        }}
      >
        Voir les articles
      </button>
    </div>
  );
}
