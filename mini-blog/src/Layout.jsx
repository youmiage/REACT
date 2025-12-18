import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  const activeStyle = {
    fontWeight: "bold",
    textDecoration: "underline",
    color: "#1d4ed8", // bleu
  };

  const linkStyle = {
    marginRight: "16px",
  };

  return (
    <div>
      {/* NAVBAR */}
      <nav style={{ padding: "16px", borderBottom: "1px solid #ddd" }}>
        <NavLink
          to="/"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
          end
        >
          Accueil
        </NavLink>

        <NavLink
          to="/articles"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          Articles
        </NavLink>

        <NavLink
          to="/about"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          About
        </NavLink>

        <NavLink
          to="/contact"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          Contact
        </NavLink>

        <NavLink
          to="/admin"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          Admin
        </NavLink>

        {/* BONUS */}
        <NavLink
          to="/help"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          Help
        </NavLink>

        <NavLink
          to="/profile"
          style={({ isActive }) => (isActive ? activeStyle : linkStyle)}
        >
          Profile
        </NavLink>
        <NavLink to="/help" style={({ isActive }) => isActive ? { fontWeight: "bold" } : {}}>
  Help
</NavLink>

      </nav>

      {/* CONTENU DES PAGES */}
      <main style={{ padding: "20px" }}>
        <h1>hello my </h1>
        <Outlet />
      </main>
    </div>
  );
}
