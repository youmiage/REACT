import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Contact() {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault(); // empêcher le rechargement

    console.log("Message envoyé :", message);

    // Redirection vers l'accueil
    navigate("/");
  };

  return (
    <div>
      <h1>Contact</h1>

      <form onSubmit={handleSubmit}>
        <label>
          Votre message :
          <br />
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            cols={40}
            style={{ marginTop: "8px" }}
          />
        </label>

        <br />
        <button type="submit" style={{ marginTop: "12px", padding: "8px 16px" }}>
          Envoyer
        </button>
      </form>
    </div>
  );
}
