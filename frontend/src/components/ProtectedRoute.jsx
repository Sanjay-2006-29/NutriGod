import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page muted">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Force onboarding if profile isn't set yet
  if (!user.profile?.heightCm && window.location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
