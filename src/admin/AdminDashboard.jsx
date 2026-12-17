import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import { RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";
import "./admin.css";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
);

const ROLES_LIST = ["donor", "charity", "volunteer", "beneficiary", "admin"];

function AdminDashboard() {
  const { isAdmin, profile } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [haltedForNonAdmin, setHaltedForNonAdmin] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!feedback.text) return;
    const t = setTimeout(() => setFeedback({ type: "", text: "" }), 4000);
    return () => clearTimeout(t);
  }, [feedback]);

  const handleErr = useCallback(
    (err, fallback) => {
      if (isAdmin) {
        setFeedback({ type: "danger", text: err?.message || fallback });
      } else {
        setHaltedForNonAdmin(true);
        setFeedback({ type: "", text: "" });
      }
    },
    [isAdmin],
  );

  const loadAllAdminData = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setHaltedForNonAdmin(false);

    const [pRes, dRes, rRes, mRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("surplus_donations")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("donation_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    setLoading(false);

    const firstError = pRes.error || dRes.error || rRes.error || mRes.error;
    if (firstError) {
      handleErr(firstError, "Failed to load admin analytics and records.");
      return;
    }

    setProfiles(pRes.data || []);
    setDonations(dRes.data || []);
    setRequests(rRes.data || []);
    setMessages(mRes.data || []);
  }, [handleErr]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleRoleChange = async (targetUserId, newRole) => {
    if (!supabase || haltedForNonAdmin) return;
    setFeedback({ type: "", text: "" });

    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", targetUserId);

    if (error) {
      handleErr(error, "Failed to update user role.");
      return;
    }

    setFeedback({
      type: "success",
      text: `User role updated to "${newRole}".`,
    });
    loadAllAdminData();
  };

  const handleToggleVerify = async (targetUserId, currentVerified) => {
    if (!supabase || haltedForNonAdmin) return;
    setFeedback({ type: "", text: "" });

    const { error } = await supabase
      .from("profiles")
      .update({ is_verified: !currentVerified })
      .eq("id", targetUserId);

    if (error) {
      handleErr(error, "Failed to update verification status.");
      return;
    }

    setFeedback({ type: "success", text: "Verification status updated." });
    loadAllAdminData();
  };

  const handleDeleteDonation = async (donationId) => {
    if (!supabase || haltedForNonAdmin) return;
    if (!window.confirm("Delete this batch and its related requests?")) return;
    setFeedback({ type: "", text: "" });

    await supabase
      .from("donation_requests")
      .delete()
      .eq("donation_id", donationId);

    const { error } = await supabase
      .from("surplus_donations")
      .delete()
      .eq("id", donationId);

    if (error) {
      handleErr(error, "Failed to delete record.");
      return;
    }

    setFeedback({ type: "success", text: "Record deleted." });
    loadAllAdminData();
  };

  const handleMessageStatus = async (msgId, status) => {
    if (!supabase || haltedForNonAdmin) return;
    setFeedback({ type: "", text: "" });

    const { error } = await supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", msgId);

    if (error) {
      handleErr(error, "Failed to update message status.");
      return;
    }

    setFeedback({ type: "success", text: "Message status updated." });
    loadAllAdminData();
  };

  const roleChartData = useMemo(() => {
    const counts = ROLES_LIST.map(
      (r) => profiles.filter((p) => p.role === r).length,
    );
    return {
      labels: ["Donors", "Charities", "Volunteers", "Beneficiaries", "Admins"],
      datasets: [
        {
          label: "Users by Role",
          data: counts,
          backgroundColor: [
            "#e06d2b",
            "#2c1b18",
            "#16323d",
            "#c85619",
            "#6d4c41",
          ],
          borderWidth: 1,
        },
      ],
    };
  }, [profiles]);

  const activityChartData = useMemo(() => {
    const totalMeals = donations.reduce(
      (sum, d) => sum + (Number(d.meals_count) || 0),
      0,
    );
    const doneCount = requests.filter((r) => r.status === "done").length;

    return {
      labels: ["Batches", "Total Meals", "Requests", "Done"],
      datasets: [
        {
          label: "Platform Metrics",
          data: [donations.length, totalMeals, requests.length, doneCount],
          backgroundColor: "#e06d2b",
          borderRadius: 10,
        },
      ],
    };
  }, [donations, requests]);

  const donationMap = useMemo(
    () => new Map(donations.map((d) => [d.id, d])),
    [donations],
  );
  const profileMap = useMemo(
    () => new Map(profiles.map((p) => [p.id, p])),
    [profiles],
  );

  if (haltedForNonAdmin && !isAdmin) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border mb-2" style={{ color: "#e06d2b" }} />
        <div className="text-muted">Loading...</div>
      </div>
    );
  }

  return (
    <div className="container py-5 awn-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <span
            className="badge px-3 py-2 mb-2 d-inline-flex align-items-center gap-1 fw-semibold"
            style={{
              backgroundColor: "#fff0e6",
              color: "#be5216",
              borderRadius: "18px 8px 18px 8px",
            }}
          >
            <ShieldCheck size={15} />
            <span>
              <span className="awn-tashkeel">عَوْنْ</span> • Admin Center
            </span>
          </span>
          <h3 className="fw-bold mb-0">
            Operations — {profile?.full_name || "Admin"}
          </h3>
        </div>

        <button
          type="button"
          className="btn btn-awn-brown awn-wave-btn px-4 py-2 d-inline-flex align-items-center gap-2"
          onClick={loadAllAdminData}
        >
          <RefreshCw size={15} />
          <span>Refresh Data</span>
        </button>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} rounded-4`}>
          {feedback.text}
        </div>
      )}

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <div className="awn-sculpt-card p-3">
            <div className="text-muted small">Registered Users</div>
            <div className="fs-3 fw-bold">{profiles.length}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="awn-sculpt-card p-3">
            <div className="text-muted small">Meals & Boxes Batches</div>
            <div className="fs-3 fw-bold" style={{ color: "#be5216" }}>
              {donations.length}
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="awn-sculpt-card p-3">
            <div className="text-muted small">Pickup Requests</div>
            <div className="fs-3 fw-bold">{requests.length}</div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="awn-sculpt-card p-3">
            <div className="text-muted small">Contact Messages</div>
            <div className="fs-3 fw-bold" style={{ color: "#16323d" }}>
              {messages.length}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: "overview", label: "Analytics & Charts" },
          { id: "users", label: "Users & Roles" },
          { id: "donations", label: "Meals & Requests" },
          { id: "messages", label: "Messages" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-sm awn-wave-btn px-4 py-2 ${
              activeTab === tab.id ? "btn-awn-orange" : "bg-white border"
            }`}
            style={activeTab !== tab.id ? { color: "#2c1b18" } : undefined}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" style={{ color: "#e06d2b" }} />
        </div>
      ) : (
        <>
          {activeTab === "overview" && (
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="awn-sculpt-card p-4 h-100">
                  <h6 className="fw-bold mb-3">Users Distribution by Role</h6>
                  <Doughnut data={roleChartData} />
                </div>
              </div>
              <div className="col-lg-7">
                <div className="awn-sculpt-card p-4 h-100">
                  <h6 className="fw-bold mb-3">Sharing & Delivery Metrics</h6>
                  <Bar data={activityChartData} />
                </div>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div className="awn-sculpt-card p-4">
              <h6 className="fw-bold mb-3">
                Manage Users, Roles & Verification
              </h6>
              <div className="table-responsive awn-table-wrap">
                <table className="table awn-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Name / Venue</th>
                      <th>Role</th>
                      <th>Verified</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="fw-bold">
                            {p.venue_name || p.full_name}
                          </div>
                          <div className="small text-muted">{p.email}</div>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm awn-input py-1"
                            value={p.role || "beneficiary"}
                            onChange={(e) =>
                              handleRoleChange(p.id, e.target.value)
                            }
                          >
                            {ROLES_LIST.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span
                            className="badge rounded-pill"
                            style={{
                              backgroundColor: p.is_verified
                                ? "#fff0e6"
                                : "#f5ede6",
                              color: p.is_verified ? "#be5216" : "#4e342e",
                            }}
                          >
                            {p.is_verified ? "Verified" : "Pending"}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-awn-brown awn-wave-btn px-3"
                            onClick={() =>
                              handleToggleVerify(p.id, p.is_verified)
                            }
                          >
                            {p.is_verified ? "Unverify" : "Verify"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "donations" && (
            <div className="d-flex flex-column gap-4">
              <div className="awn-sculpt-card p-4">
                <h6 className="fw-bold mb-3">All Meals & Boxes Batches</h6>
                <div className="table-responsive awn-table-wrap">
                  <table className="table awn-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Title & Donor</th>
                        <th>Remaining / Total</th>
                        <th>Pickup Address</th>
                        <th>Status</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {donations.map((d) => {
                        const rem = Number(
                          d.remaining_meals ?? d.meals_count ?? 0,
                        );
                        return (
                          <tr key={d.id}>
                            <td>
                              <div className="fw-bold">{d.food_title}</div>
                              <div className="small text-muted">
                                {d.donor_name || "-"}{" "}
                                {d.donor_phone ? `• ${d.donor_phone}` : ""}
                              </div>
                            </td>
                            <td>
                              <strong>{rem}</strong> / {d.meals_count}
                            </td>
                            <td className="small text-muted">
                              {d.pickup_address || "-"}
                            </td>
                            <td>
                              <span
                                className="badge rounded-pill"
                                style={{
                                  backgroundColor: "#fff0e6",
                                  color: "#be5216",
                                }}
                              >
                                {d.status}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-pill"
                                onClick={() => handleDeleteDonation(d.id)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="awn-sculpt-card p-4">
                <h6 className="fw-bold mb-3">All Pickup & Delivery Requests</h6>
                <div className="table-responsive awn-table-wrap">
                  <table className="table awn-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Item & Qty</th>
                        <th>Recipient</th>
                        <th>Volunteer</th>
                        <th>Code</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((r) => {
                        const don = donationMap.get(r.donation_id);
                        const rec = profileMap.get(r.requester_id);
                        const vol = profileMap.get(r.volunteer_id);

                        return (
                          <tr key={r.id}>
                            <td>
                              <div className="fw-bold">
                                {don?.food_title || "Shared Item"}
                              </div>
                              <div className="small text-muted">
                                Qty: {r.requested_meals || 1}
                              </div>
                            </td>
                            <td className="small">
                              {rec?.full_name || rec?.email || "Recipient"}
                            </td>
                            <td className="small text-muted">
                              {vol?.full_name || vol?.email || "Unassigned"}
                            </td>
                            <td>
                              <code
                                className="fw-bold"
                                style={{ color: "#be5216" }}
                              >
                                {r.pickup_code}
                              </code>
                            </td>
                            <td>
                              <span
                                className="badge rounded-pill"
                                style={{
                                  backgroundColor: "#fff0e6",
                                  color: "#be5216",
                                }}
                              >
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === "messages" && (
            <div className="awn-sculpt-card p-4">
              <h6 className="fw-bold mb-3">Contact Messages</h6>
              {messages.length === 0 ? (
                <p className="text-muted mb-0">No contact messages yet.</p>
              ) : (
                <div className="table-responsive awn-table-wrap">
                  <table className="table awn-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Sender</th>
                        <th>Message</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {messages.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <div className="fw-bold">{m.full_name}</div>
                            <div className="small text-muted">{m.email}</div>
                          </td>
                          <td>{m.message}</td>
                          <td>
                            <span
                              className="badge rounded-pill"
                              style={{
                                backgroundColor: "#fff0e6",
                                color: "#be5216",
                              }}
                            >
                              {m.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm btn-awn-orange awn-wave-btn px-3"
                              onClick={() =>
                                handleMessageStatus(m.id, "resolved")
                              }
                            >
                              Mark Resolved
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminDashboard;
