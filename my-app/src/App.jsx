
import { useState } from "react";
import Bonjour from "./components/Bonjour";
import Notifications from "./components/Notifications";
import Profil from "./components/Profil";
import "./index.css";

export default function App() {
  
  const [notifCount, setNotifCount] = useState(3);
  const user = {
    name: "younes",
    email: "younes@gmail.com",
    isAdmin: true,
  };

  return (
    <div className="app">
      <h1>Exercices REACT</h1>

      <section className="card">
        <h2>Ex 1 — Bonjour</h2>
        <Bonjour />
      </section>

      <section className="card">
        <h2>Ex 2 — Notifications</h2>
        <Notifications count={notifCount} />
        <div style={{ marginTop: 8 }}>
          <button onClick={() => setNotifCount((c) => c + 1)}>+1 notif</button>{" "}
          <button onClick={() => setNotifCount((c) => Math.max(0, c - 1))}>-1</button>
        </div>
      </section>

      <section className="card">
        <h2>Ex 3 — Profil</h2>
        <Profil user={user} />
      </section>
    </div>
  );
}
