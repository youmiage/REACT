import { useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";

export default function Login({ isAuth, onLogin }) {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  // Redirection immédiate si déjà connecté
  if (isAuth) {
    return <Navigate to="/admin" replace />;
  }

  // Page à retourner après login
  const from = location.state?.from || "/admin";

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(email); // dispatch login via Redux
    navigate(from, { replace: true });
  };

  return (
    <div>
      <h1>Connexion</h1>

      {location.state?.from && (
        <p style={{ color: "red" }}>
          Vous devez être connecté pour accéder à : {location.state.from}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label>
          Email :
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ marginLeft: "8px" }}
          />
        </label>
        <br />
        <button type="submit" style={{ marginTop: "12px", padding: "8px 16px" }}>
          Se connecter
        </button>
      </form>
    </div>
  );
}
