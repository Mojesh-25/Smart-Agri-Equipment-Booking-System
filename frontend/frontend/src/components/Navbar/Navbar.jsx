import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return "/";

    if (user.role === "owner") return "/owner/dashboard";
    if (user.role === "admin") return "/admin/dashboard";

    return "/farmer/dashboard";
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LOGO */}
        <Link to="/" className="navbar-logo" onClick={handleLinkClick}>
          🌾 <span>AgriBook</span>
        </Link>

        {/* MENU TOGGLE */}
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        {/* MENU */}
        <div className={`navbar-menu ${menuOpen ? "active" : ""}`}>

          <Link
            to="/"
            className="nav-link"
            onClick={handleLinkClick}
          >
            Home
          </Link>

          <Link
            to="/equipment"
            className="nav-link"
            onClick={handleLinkClick}
          >
            Equipment
          </Link>

          {/* AUTH LOGIC */}
          {isAuthenticated && user ? (
            <>
              <Link
                to={getDashboardLink()}
                className="nav-link"
                onClick={handleLinkClick}
              >
                Dashboard
              </Link>

              <Link
                to="/bookings"
                className="nav-link"
                onClick={handleLinkClick}
              >
                My Bookings
              </Link>

              {/* USER INFO */}
              <div className="nav-user">
                <span className="user-name">{user.name}</span>
                <span className="user-role badge badge-info">
                  {user.role}
                </span>

                <button
                  onClick={handleLogout}
                  className="btn btn-danger btn-sm"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="nav-auth">
              <Link
                to="/login"
                className="nav-link"
                onClick={handleLinkClick}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={handleLinkClick}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;