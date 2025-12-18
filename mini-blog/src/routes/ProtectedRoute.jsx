import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  // Récupération directe de isAuth depuis Redux
  const isAuth = useSelector((state) => state.auth.isAuth);
  const location = useLocation();

  if (!isAuth) {
    // Redirection vers /login si non authentifié
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Si authentifié, afficher le composant enfant
  return children;
}
