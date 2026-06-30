import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/log", label: "Log a meal" },
  { to: "/history", label: "History" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav
      style={{
        borderBottom: "1px solid var(--hairline)",
        background: "var(--surface)",
      }}
    >
      <div
        className="page"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 1.5rem",
        }}
      >
        <Link to="/dashboard" className="display" style={{ fontSize: "1.3rem", color: "var(--text)" }}>
          NutriGuard
        </Link>

        <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                color: location.pathname === link.to ? "var(--gold)" : "var(--text-muted)",
                fontWeight: 600,
                fontSize: "0.9rem",
              }}
            >
              {link.label}
            </Link>
          ))}
          {user.isPremium && (
            <span
              className="mono"
              style={{
                fontSize: "0.7rem",
                background: "var(--gold)",
                color: "#1B2A22",
                padding: "0.2rem 0.5rem",
                borderRadius: "999px",
                fontWeight: 700,
              }}
            >
              PRO
            </span>
          )}
          <button className="btn btn-ghost" onClick={handleLogout} style={{ padding: "0.4rem 0.8rem" }}>
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
