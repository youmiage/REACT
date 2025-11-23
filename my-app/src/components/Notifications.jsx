
import React from "react";

export default function Notifications({ count = 0 }) {
  
  if (count <= 0) return null; 

 
  const plural = count > 1 ? "notifications" : "notification";

  return (
    <div className="notifications">
      Vous avez <strong>{count}</strong> {plural}.
    </div>
  );
}
