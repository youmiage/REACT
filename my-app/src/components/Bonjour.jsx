
import React from "react";

export default function Bonjour() {
  const hour = new Date().getHours(); 
  const condition = hour < 12 ? "Bonjour" : "Bonsoir";

  return (
    <div>
      <p>Il est {hour}h — <strong>{condition} !</strong></p>
    </div>
  );
}
