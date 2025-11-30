import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

// Layout
import Layout from "./Layout";
import ProfileLayout from "./Layout/ProfileLayout";

// Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Help from "./pages/Help";

// Articles
import Articles from "./pages/Articles";
import Article from "./pages/Article";
import ArticleComments from "./pages/ArticleComments";

// Profile
import ProfileInfo from "./pages/ProfileInfo";
import ProfilePosts from "./pages/ProfilePosts";

// Login/Admin/Editor
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import EditorPage from "./pages/EditorPage";

// ProtectedRoute
import ProtectedRoute from "./routes/ProtectedRoute";

// Redux actions
import { login, logout } from "./features/auth/authSlice";

export default function AppRoutes() {
  const isAuth = useSelector((state) => state.auth.isAuth);
  const userRole = useSelector((state) => state.auth.userRole);
  const dispatch = useDispatch();

  const handleLogin = (email) => {
    dispatch(login({ email, role: "admin" })); // rôle par défaut pour test
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <Routes>
      {/* Layout global */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="help" element={<Help />} />

        {/* Profile avec layout interne */}
        <Route path="profile" element={<ProfileLayout />}>
          <Route index element={<p>Choisissez une section</p>} />
          <Route path="info" element={<ProfileInfo />} />
          <Route path="posts" element={<ProfilePosts />} />
        </Route>

        {/* Articles avec nested routes */}
        <Route path="articles" element={<Articles />}>
          <Route index element={<p>Sélectionnez un article</p>} />
          <Route path=":id" element={<Article />} />
          <Route path=":id/comments" element={<ArticleComments />} />
          <Route path="*" element={<p>Section Articles : page introuvable.</p>} />
        </Route>

        {/* Login / Admin */}
        <Route path="login" element={<Login onLogin={handleLogin} />} />

        <Route
          path="admin"
          element={
            <ProtectedRoute>
              <Admin onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Route Editor par rôle */}
        <Route
          path="editor"
          element={
            userRole === "editor" || userRole === "admin" ? (
              <EditorPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
      </Route>

      {/* 404 globale */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
