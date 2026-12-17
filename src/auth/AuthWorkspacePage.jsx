import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./AuthContext";

function getDashboardRouteByRole(role) {
  if (role === "admin") return "/admin";
  if (role === "donor") return "/donor";
  if (role === "volunteer") return "/volunteer";
  if (role === "charity" || role === "beneficiary") return "/recipient";
  return "/recipient";
}

function AuthWorkspacePage() {
  const navigate = useNavigate();
  const {
    user,
    role,
    loading,
    authError,
    setAuthError,
    signUpUser,
    signInUser,
    signOutUser,
  } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [submitting, setSubmitting] = useState(false);
  const [nonAdminLoading, setNonAdminLoading] = useState(false);
  const [localError, setLocalError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [canResendConfirm, setCanResendConfirm] = useState(false);
  const [resending, setResending] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Sign up fields
  const [fullName, setFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("donor");
  const [donorType, setDonorType] = useState("individual");
  const [venueName, setVenueName] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");

  const activeError = localError || authError;

  // Auto-dismiss alerts after 4 seconds
  useEffect(() => {
    if (!activeError && !infoMsg) return;
    const timer = setTimeout(() => {
      setLocalError("");
      setInfoMsg("");
      if (setAuthError) setAuthError("");
    }, 4000);
    return () => clearTimeout(timer);
  }, [activeError, infoMsg, setAuthError]);

  // Redirect logged-in user to their own role route
  useEffect(() => {
    if (!loading && user && role) {
      navigate(getDashboardRouteByRole(role), { replace: true });
    }
  }, [loading, user, role, navigate]);

  const clearBanners = () => {
    setLocalError("");
    setInfoMsg("");
    setCanResendConfirm(false);
    if (setAuthError) setAuthError("");
  };

  const handleResendConfirmation = async () => {
    const targetEmail = (loginEmail || signupEmail).trim();
    if (!supabase || !targetEmail) {
      setLocalError("Enter your email first to resend confirmation.");
      return;
    }
    setResending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: targetEmail,
    });
    setResending(false);

    if (error) {
      setLocalError(error.message || "Could not resend confirmation email.");
    } else {
      setCanResendConfirm(false);
      setInfoMsg("Confirmation email sent! Check your inbox or spam folder.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearBanners();
    setNonAdminLoading(false);
    setSubmitting(true);

    const { error } = await signInUser({
      emailOrAlias: loginEmail,
      password: loginPassword,
    });

    setSubmitting(false);

    if (error) {
      const msg = error.message || "Sign in failed.";
      setLocalError(msg);
      if (msg.toLowerCase().includes("email not confirmed")) {
        setCanResendConfirm(true);
      }
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    clearBanners();
    setNonAdminLoading(false);
    setSubmitting(true);

    const { error } = await signUpUser({
      fullName,
      email: signupEmail,
      password: signupPassword,
      role: selectedRole,
      donorType,
      venueName,
      facebookUrl,
      phonePrimary,
      phoneSecondary,
    });

    setSubmitting(false);

    if (error) {
      if (error.isNonAdminLoadingHalt) {
        setNonAdminLoading(true);
      } else {
        setLocalError(error.message || "Sign up failed.");
      }
      return;
    }

    setLoginEmail(signupEmail.trim());
    setInfoMsg("Account created! You can sign in now.");
    setMode("login");
  };

  if (loading || nonAdminLoading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-success mb-2" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="container py-5 text-center">
        <p className="mb-3">
          Signed in as <strong>{user.email}</strong> ({role || "member"})
        </p>
        <div className="d-flex justify-content-center gap-2">
          <button
            type="button"
            className="btn btn-success"
            onClick={() => navigate(getDashboardRouteByRole(role))}
          >
            Go to My Workspace
          </button>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={signOutUser}
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex gap-2 mb-4">
              <button
                type="button"
                className={`btn flex-fill ${
                  mode === "login" ? "btn-success" : "btn-outline-success"
                }`}
                onClick={() => {
                  setMode("login");
                  clearBanners();
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn flex-fill ${
                  mode === "signup" ? "btn-success" : "btn-outline-success"
                }`}
                onClick={() => {
                  setMode("signup");
                  clearBanners();
                }}
              >
                Create Account
              </button>
            </div>

            {activeError && (
              <div
                className="alert alert-danger rounded-3 d-flex justify-content-between align-items-start gap-2"
                role="alert"
              >
                <div>
                  <div>{activeError}</div>
                  {canResendConfirm && (
                    <button
                      type="button"
                      className="btn btn-sm btn-dark mt-2"
                      onClick={handleResendConfirmation}
                      disabled={resending}
                    >
                      {resending ? "Sending..." : "Resend Confirmation Email"}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={clearBanners}
                />
              </div>
            )}

            {infoMsg && (
              <div
                className="alert alert-success rounded-3 d-flex justify-content-between align-items-center gap-2"
                role="alert"
              >
                <span>{infoMsg}</span>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={clearBanners}
                />
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="you@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={submitting}
                >
                  {submitting ? "Signing in..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup}>
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  >
                    <option value="donor">
                      Donor (Individual or Restaurant/Venue)
                    </option>
                    <option value="charity">Charity Organization</option>
                    <option value="volunteer">Delivery Volunteer</option>
                    <option value="beneficiary">Individual Beneficiary</option>
                  </select>
                </div>

                {selectedRole === "donor" && (
                  <div className="p-3 border rounded-3 mb-3 bg-light">
                    <div className="mb-3">
                      <label className="form-label">Donor Account Type</label>
                      <select
                        className="form-select"
                        value={donorType}
                        onChange={(e) => setDonorType(e.target.value)}
                      >
                        <option value="individual">Individual</option>
                        <option value="venue">
                          Restaurant / Venue / Organization
                        </option>
                      </select>
                    </div>

                    {donorType === "venue" && (
                      <>
                        <div className="mb-3">
                          <label className="form-label">
                            Venue / Restaurant Name
                          </label>
                          <input
                            type="text"
                            className="form-control"
                            value={venueName}
                            onChange={(e) => setVenueName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label">Facebook URL</label>
                          <input
                            type="url"
                            className="form-control"
                            placeholder="https://facebook.com/..."
                            value={facebookUrl}
                            onChange={(e) => setFacebookUrl(e.target.value)}
                          />
                        </div>
                      </>
                    )}

                    <div className="row g-2">
                      <div className="col-sm-6">
                        <label className="form-label">Primary Phone</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={phonePrimary}
                          onChange={(e) => setPhonePrimary(e.target.value)}
                        />
                      </div>
                      <div className="col-sm-6">
                        <label className="form-label">Secondary Phone</label>
                        <input
                          type="tel"
                          className="form-control"
                          value={phoneSecondary}
                          onChange={(e) => setPhoneSecondary(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    minLength={6}
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100"
                  disabled={submitting}
                >
                  {submitting ? "Creating account..." : "Create Account"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthWorkspacePage;
