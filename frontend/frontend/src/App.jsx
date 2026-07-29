// frontend/src/App.js

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Home from "./pages/Home/Home.jsx";
import Login from "./pages/Login/Login.jsx";
import Register from "./pages/Register/Register.jsx";
import EquipmentList from "./pages/EquipmentList/EquipmentList.jsx";
import EquipmentDetail from "./pages/EquipmentDetail/EquipmentDetail.jsx";
import FarmerDashboard from "./pages/FarmerDashboard/FarmerDashboard.jsx";

import Navbar from "./components/Navbar/Navbar.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import "./styles/global.css";

/* =========================
   Protected Route
========================= */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

/* =========================
   Routes
========================= */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/equipment" element={<EquipmentList />} />
      <Route path="/equipment/:id" element={<EquipmentDetail />} />

      {/* Protected Farmer Route */}
      <Route
        path="/farmer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["farmer"]}>
            <FarmerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

/* =========================
   Main App
========================= */
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <AppRoutes />
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;