import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

function getRouteByRole(role) {
  if (role === "admin") return "/admin";
  if (role === "donor") return "/donor";
  if (role === "volunteer") return "/volunteer";
  return "/recipient";
}

function LoginPage() {
  const navigate = useNavigate();
  const { user, role, loading, authError, setAuthError, signInUser } =
    useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const activeError = errorMsg || authError;

  useEffect(() => {
    if (!loading && user) {
      navigate(getRouteByRole(role), { replace: true });
    }
  }, [loading, user, role, navigate]);

  useEffect(() => {
    if (!activeError) return;
    const t = setTimeout(() => {
      setErrorMsg("");
      if (setAuthError) setAuthError("");
    }, 4000);
    return () => clearTimeout(t);
  }, [activeError, setAuthError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (setAuthError) setAuthError("");
    setSubmitting(true);

    const { error } = await signInUser({
      emailOrAlias: email,
      password,
    });

    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message || "Sign in failed.");
    }
  };

  if (loading || user) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success mb-2" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="text-center mb-4">
              <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill mb-2 d-inline-block">
                Awn Portal
              </span>
              <h3 className="fw-bold mb-1">Sign In</h3>
              <p className="text-muted small mb-0">
                Sign in to access your workspace
              </p>
            </div>

            {activeError && (
              <div className="alert alert-danger rounded-3" role="alert">
                {activeError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="donor1@awn.test"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-success w-100 py-2 fw-semibold"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <hr className="my-4" />

            <div className="text-center small">
              <span className="text-muted">Don&apos;t have an account? </span>
              <Link to="/register" className="fw-semibold text-success">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
