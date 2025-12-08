export default function Admin({ onLogout }) {
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Cette zone est protégée.</p>
      <button
        onClick={onLogout}
        style={{ marginTop: "12px", padding: "8px 16px" }}
      >
        Se déconnecter
      </button>
    </div>
  );
}
