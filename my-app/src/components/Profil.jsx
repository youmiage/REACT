
import React from "react";

export default function Profil({ user }) {
  if (!user) return <div>Utilisateur inconnu</div>;

  return (
    <div className="profil">
      <div>
        <strong>Nom :</strong> {user.name}
      </div>
      <div>
        <strong>Email :</strong> {user.email}
      </div>

      {/* si isAdmin = true -> afficher un message Admin en rouge */}
      {user.isAdmin && (
        <div className="adminBadge" role="status">
          Admin
        </div>
      )}
    </div>
  );
}
