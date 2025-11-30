import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div>
      <h1>404 - Page introuvable</h1>
      <p>La page que vous cherchez n'existe pas.</p>

      <Link to="/" style={{ color: "blue", textDecoration: "underline" }}>
        Retour à l'accueil
      </Link>
    </div>
  );
}
