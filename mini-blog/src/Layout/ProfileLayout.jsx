import { NavLink, Outlet } from "react-router-dom";

export default function ProfileLayout() {
  return (
    <div style={{ display: "flex" }}>
      <nav style={{ width: "200px", marginRight: "20px" }}>
        <ul>
          <li>
            <NavLink
              to="info"
              style={({ isActive }) => (isActive ? { fontWeight: "bold", color: "blue" } : {})}
            >
              Infos
            </NavLink>
          </li>
          <li>
            <NavLink
              to="posts"
              style={({ isActive }) => (isActive ? { fontWeight: "bold", color: "blue" } : {})}
            >
              Posts
            </NavLink>
          </li>
        </ul>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
