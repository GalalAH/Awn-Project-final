import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

function SessionBar() {
  const navigate = useNavigate();
  const { user, role, signOutUser } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    await signOutUser();
    navigate("/login", { replace: true });
  };

  const workspacePath =
    role === "admin"
      ? "/admin"
      : role === "donor"
        ? "/donor"
        : role === "volunteer"
          ? "/volunteer"
          : "/recipient";

  return (
    <div className="bg-white border-bottom py-2 shadow-2xs">
      <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-success-subtle text-success rounded-pill px-3 py-1">
            {role || "member"}
          </span>
          <Link
            to={workspacePath}
            className="btn btn-sm btn-outline-success rounded-pill px-3"
          >
            My Workspace
          </Link>
        </div>

        <div className="d-flex align-items-center gap-3">
          <span className="text-muted small d-none d-md-inline">
            {user.email}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-danger rounded-pill px-3 fw-semibold"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default SessionBar;
