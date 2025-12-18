//src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

import Layout from './components/layout/Layout';

// Auth
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';

// Pages
import DashboardPage from './pages/Dashboard/DashboardPage';
import ClientsListPage from './pages/Clients/ClientsListPage';
import ClientDetailsPage from './pages/Clients/ClientDetailsPage';

import ProjectsListPage from './pages/Projects/ProjectsListPage';
import ProjectDetailsPage from './pages/Projects/ProjectDetailsPage';

import TasksPage from './pages/Tasks/TasksPage';
import TaskDetailsPage from './pages/Tasks/TaskDetailsPage';

import TimeTrackingPage from './pages/TimeTracking/TimeTrackingPage';

import InvoicesPage from './pages/Invoices/InvoicesPage';
import InvoiceDetailsPage from './pages/Invoices/InvoiceDetailsPage';

// Auth Guard
const AuthGuard = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div>Chargement...</div>;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected */}
      <Route path="/" element={<AuthGuard><Layout /></AuthGuard>}>

        <Route index element={<DashboardPage />} />
        <Route path="dashboard" element={<DashboardPage />} />

        {/* Clients */}
        <Route path="clients" element={<ClientsListPage />} />
        <Route path="clients/:id" element={<ClientDetailsPage />} />

        {/* Projects */}
        <Route path="projects" element={<ProjectsListPage />} />
        <Route path="projects/:id" element={<ProjectDetailsPage />} />

        {/* Tasks */}
        <Route path="tasks" element={<TasksPage />} />
        <Route path="tasks/:id" element={<TaskDetailsPage />} />

        {/* Time Tracking */}
        <Route path="time-tracking" element={<TimeTrackingPage />} />

        {/* Invoices */}
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="invoices/:id" element={<InvoiceDetailsPage />} />

      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
