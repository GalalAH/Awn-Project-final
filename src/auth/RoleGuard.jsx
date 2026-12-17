import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

function RoleGuard({ allowedRoles = [], children }) {
  const { user, role, isAdmin, authError, loading } = useAuth();

  // While loading auth/profile state, show loading spinner
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // If an error occurred: Admin sees explicit English error; non-admin stays in loading/halted state
  if (authError) {
    if (isAdmin) {
      return (
        <div className="container py-5">
          <div className="alert alert-danger" role="alert">
            <strong>Admin Auth Error:</strong> {authError}
          </div>
        </div>
      );
    }

    return (
      <div className="d-flex flex-column justify-content-center align-items-center py-5 gap-3">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <span className="text-muted">Loading...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/registeration" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RoleGuard;
