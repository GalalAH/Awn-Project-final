import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

function getRouteByRole(role) {
  if (role === "admin") return "/admin";
  if (role === "donor") return "/donor";
  if (role === "volunteer") return "/volunteer";
  return "/recipient";
}

function RegisterPage() {
  const navigate = useNavigate();
  const { user, role, loading, authError, setAuthError, signUpUser } =
    useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("donor");
  const [donorType, setDonorType] = useState("individual");
  const [venueName, setVenueName] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [nonAdminLoading, setNonAdminLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const activeError = errorMsg || authError;

  useEffect(() => {
    if (!loading && user && !successMsg) {
      navigate(getRouteByRole(role), { replace: true });
    }
  }, [loading, user, role, successMsg, navigate]);

  useEffect(() => {
    if (!activeError && !successMsg) return;
    const t = setTimeout(() => {
      setErrorMsg("");
      setSuccessMsg("");
      if (setAuthError) setAuthError("");
    }, 4000);
    return () => clearTimeout(t);
  }, [activeError, successMsg, setAuthError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setNonAdminLoading(false);
    if (setAuthError) setAuthError("");
    setSubmitting(true);

    const { error } = await signUpUser({
      fullName,
      email,
      password,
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
        setErrorMsg(error.message || "Registration failed.");
      }
      return;
    }

    setSuccessMsg("Account created! Redirecting to Sign In...");
    setTimeout(() => {
      navigate("/login", { replace: true });
    }, 900);
  };

  if (loading || nonAdminLoading || (user && !successMsg)) {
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
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="text-center mb-4">
              <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill mb-2 d-inline-block">
                Join Awn
              </span>
              <h3 className="fw-bold mb-1">Create Account</h3>
              <p className="text-muted small mb-0">
                Choose your role to get started
              </p>
            </div>

            {activeError && (
              <div className="alert alert-danger rounded-3" role="alert">
                {activeError}
              </div>
            )}

            {successMsg && (
              <div className="alert alert-success rounded-3" role="alert">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Role</label>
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
                    <label className="form-label fw-semibold">
                      Donor Account Type
                    </label>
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
                        <label className="form-label fw-semibold">
                          Venue / Restaurant Name
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g., Al-Baraka Kitchen"
                          value={venueName}
                          onChange={(e) => setVenueName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Facebook URL
                        </label>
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
                      <label className="form-label fw-semibold">
                        Primary Phone
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="01xxxxxxxxx"
                        value={phonePrimary}
                        onChange={(e) => setPhonePrimary(e.target.value)}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label fw-semibold">
                        Secondary Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="01xxxxxxxxx"
                        value={phoneSecondary}
                        onChange={(e) => setPhoneSecondary(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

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
                  minLength={6}
                  placeholder="At least 6 characters"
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
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <hr className="my-4" />

            <div className="text-center small">
              <span className="text-muted">Already have an account? </span>
              <Link to="/login" className="fw-semibold text-success">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
