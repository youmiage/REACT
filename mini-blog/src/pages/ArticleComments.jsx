import { useParams, Link } from "react-router-dom";

export default function ArticleComments() {
  const { id } = useParams();

  // Données de commentaires fictives
  const fakeComments = {
    1: ["Super article !", "Très clair, merci."],
    2: ["J'ai enfin compris les routes dynamiques."],
    3: [],
    4: ["Excellent résumé sur useNavigate."],
  };

  const comments = fakeComments[id] || [];

  return (
    <div>
      <h3>Commentaires pour l'article {id}</h3>

      {comments.length === 0 ? (
        <p>Aucun commentaire pour l'instant.</p>
      ) : (
        <ul>
          {comments.map((c, index) => (
            <li key={index}>{c}</li>
          ))}
        </ul>
      )}

      <br />

      <Link to={`/articles/${id}`} style={{ color: "#1d4ed8", textDecoration: "underline" }}>
        Retour à l'article
      </Link>
    </div>
  );
}
