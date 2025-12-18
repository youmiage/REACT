import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import AppRoutes from "./router";
import { store } from "./store";

ReactDOM.createRoot(document.getElementById("root")).render(
   <React.StrictMode>
    {/* Fournisseur Redux */}
    <Provider store={store}>
      {/* React Router */}
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
