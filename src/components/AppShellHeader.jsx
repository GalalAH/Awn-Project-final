import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  Utensils,
  Settings,
  HeartHandshake,
} from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabaseClient";

function getRoleWorkspacePath(role) {
  switch (role) {
    case "donor":
      return "/donor";
    case "charity":
    case "beneficiary":
      return "/recipient";
    case "volunteer":
      return "/volunteer";
    case "admin":
      return "/admin";
    default:
      return "/products";
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function AppShellHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, signOut, refreshProfile } = useAuth();
  const { totalItemsCount } = useCart();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const edgeLockRef = useRef(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    setFullName(profile?.full_name || profile?.venue_name || "");
    setPhone(profile?.phone_primary || "");
    setAddress(profile?.address || "");
    setAvatarUrl(profile?.avatar_url || "");
  }, [profile]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const triggerEdgeDrawer = () => {
    if (!user || drawerOpen || settingsOpen || edgeLockRef.current) return;
    edgeLockRef.current = true;
    setDrawerOpen(true);
    setTimeout(() => {
      edgeLockRef.current = false;
    }, 600);
  };

  const handleLogout = async () => {
    setDrawerOpen(false);
    setSettingsOpen(false);
    if (signOut) {
      await signOut();
    } else if (supabase) {
      await supabase.auth.signOut();
    }
    navigate("/login");
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarUrl(URL.createObjectURL(file));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!supabase || !user) return;
    setSaving(true);
    setStatusMsg({ type: "", text: "" });

    let finalAvatar = profile?.avatar_url || "";

    if (avatarFile) {
      const ext = avatarFile.name.split(".").pop() || "png";
      const path = `avatars/${user.id}/${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("surplus-images")
        .upload(path, avatarFile, { upsert: true });

      if (!upErr) {
        const { data: pub } = supabase.storage
          .from("surplus-images")
          .getPublicUrl(path);
        if (pub?.publicUrl) finalAvatar = pub.publicUrl;
      } else {
        finalAvatar = await fileToDataUrl(avatarFile);
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim() || profile?.full_name,
        phone_primary: phone.trim() || null,
        address: address.trim() || null,
        avatar_url: finalAvatar || null,
      })
      .eq("id", user.id);

    setSaving(false);
    if (error) {
      setStatusMsg({ type: "danger", text: error.message });
      return;
    }

    setAvatarFile(null);
    if (refreshProfile) await refreshProfile();
    setStatusMsg({ type: "success", text: "Saved profile & photo." });
  };

  const rolePath = getRoleWorkspacePath(profile?.role);
  const currentAvatar =
    avatarUrl ||
    profile?.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      profile?.full_name || user?.email || "Awn",
    )}&background=2c1b18&color=fffdf9`;

  return (
    <>
      <nav className="navbar navbar-expand-lg sticky-top awn-classic-navbar py-2">
        <div className="container">
          <Link
            to="/"
            className="navbar-brand d-flex align-items-center gap-2 m-0"
          >
            <span className="awn-brand-emblem">
              <HeartHandshake size={18} />
            </span>
            <span className="awn-brand-wordmark">Awn</span>
            <span
              className="badge rounded-pill px-2 py-1 fw-bold awn-tashkeel"
              style={{
                backgroundColor: "rgba(224, 109, 43, 0.14)",
                fontSize: "0.78rem",
              }}
            >
              عَوْنْ
            </span>
          </Link>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#awnClassicNav"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="awnClassicNav">
            <ul className="navbar-nav mx-auto gap-lg-3">
              <li className="nav-item">
                <Link className="nav-link" to="/">
                  Home
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/products">
                  Meals & Boxes
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/how-it-works">
                  How it Works
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/about">
                  About
                </Link>
              </li>
              <li className="nav-item">
                <Link className="nav-link" to="/contact">
                  Contact
                </Link>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2">
              {user ? (
                <>
                  <Link
                    to="/cart"
                    className="btn btn-sm bg-white border awn-wave-btn px-3 py-2 d-inline-flex align-items-center gap-1"
                    style={{ color: "#2c1b18" }}
                  >
                    <ShoppingBag size={15} style={{ color: "#e06d2b" }} />
                    <span>Basket ({totalItemsCount || 0})</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="awn-profile-pill"
                    title="Open Menu & Workspace"
                  >
                    <img
                      src={currentAvatar}
                      alt="User"
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                    <span>{profile?.full_name || "Menu"}</span>
                    <Menu size={15} style={{ color: "#e06d2b" }} />
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-sm btn-awn-orange awn-wave-btn px-3 py-2 d-inline-flex align-items-center gap-1"
                  >
                    <LogOut size={14} />
                    <span>Log Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn btn-sm bg-white border awn-wave-btn px-3 py-2"
                    style={{ color: "#2c1b18" }}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-sm btn-awn-orange awn-wave-btn px-4 py-2"
                  >
                    Join <span className="awn-tashkeel text-white">عَوْنْ</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Right Edge Trigger when logged in */}
      {user && (
        <div
          className="awn-edge-trigger"
          onMouseEnter={triggerEdgeDrawer}
          onTouchStart={triggerEdgeDrawer}
          title="Slide out menu"
        />
      )}

      {/* Slide-out Side Menu Drawer */}
      {drawerOpen && user && (
        <div
          className="awn-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="awn-drawer-panel d-flex flex-column justify-content-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
                <span className="fw-bold">
                  <span className="awn-tashkeel">عَوْنْ</span> Menu
                </span>
                <button
                  type="button"
                  className="btn btn-sm bg-white border rounded-circle p-1"
                  onClick={() => setDrawerOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white border mb-4">
                <img
                  src={currentAvatar}
                  alt="Avatar"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <div className="overflow-hidden">
                  <div className="fw-bold text-truncate">
                    {profile?.full_name || profile?.venue_name || user.email}
                  </div>
                  <span
                    className="badge rounded-pill mt-1 fw-bold"
                    style={{
                      backgroundColor: "#fff0e6",
                      color: "#be5216",
                    }}
                  >
                    {profile?.role || "member"}
                  </span>
                </div>
              </div>

              <div className="d-grid gap-2">
                <Link
                  to={rolePath}
                  className="btn btn-awn-brown awn-wave-btn py-2 px-3 d-flex align-items-center gap-2"
                >
                  <LayoutDashboard size={17} />
                  <span>My Workspace ({profile?.role || "Dashboard"})</span>
                </Link>

                <Link
                  to="/products"
                  className="btn bg-white border awn-wave-btn py-2 px-3 d-flex align-items-center gap-2"
                  style={{ color: "#2c1b18" }}
                >
                  <Utensils size={17} style={{ color: "#e06d2b" }} />
                  <span>Meals & Boxes</span>
                </Link>

                <Link
                  to="/cart"
                  className="btn bg-white border awn-wave-btn py-2 px-3 d-flex align-items-center gap-2"
                  style={{ color: "#2c1b18" }}
                >
                  <ShoppingBag size={17} style={{ color: "#e06d2b" }} />
                  <span>Basket ({totalItemsCount || 0})</span>
                </Link>

                <button
                  type="button"
                  className="btn bg-white border awn-wave-btn py-2 px-3 d-flex align-items-center gap-2"
                  style={{ color: "#2c1b18" }}
                  onClick={() => {
                    setDrawerOpen(false);
                    setStatusMsg({ type: "", text: "" });
                    setSettingsOpen(true);
                  }}
                >
                  <Settings size={17} style={{ color: "#e06d2b" }} />
                  <span>Settings & Photo</span>
                </button>
              </div>
            </div>

            <div className="pt-3 border-top">
              <button
                type="button"
                className="btn btn-awn-orange awn-wave-btn w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Log Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Settings Modal (User / Charity / Admin Photo & Info) */}
      {settingsOpen && user && (
        <div
          className="awn-drawer-backdrop align-items-center justify-content-center p-3"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="awn-sculpt-card p-4 w-100"
            style={{ maxWidth: 460, background: "#ffffff" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Profile & Photo Settings</h5>
              <button
                type="button"
                className="btn btn-sm bg-white border rounded-circle p-1"
                onClick={() => setSettingsOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {statusMsg.text && (
              <div className={`alert alert-${statusMsg.type} py-2 small`}>
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveSettings}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <img
                  src={currentAvatar}
                  alt="Preview"
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                  className="border"
                />
                <div className="flex-fill">
                  <label className="form-label small fw-bold mb-1">
                    Profile / Charity / Admin Photo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control form-control-sm awn-input"
                    onChange={handleAvatarChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Name</label>
                <input
                  type="text"
                  className="form-control awn-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Phone</label>
                <input
                  type="tel"
                  className="form-control awn-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Address</label>
                <input
                  type="text"
                  className="form-control awn-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn bg-white border awn-wave-btn px-3"
                  style={{ color: "#2c1b18" }}
                  onClick={() => setSettingsOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-awn-orange awn-wave-btn px-4"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default AppShellHeader;
