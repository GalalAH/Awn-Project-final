import React, { useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";

function VolunteerPanel() {
  const { user, profile, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadTasks = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const [
      { data: reqData, error: rErr },
      { data: donationsData },
      { data: profilesData },
    ] = await Promise.all([
      supabase
        .from("donation_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("surplus_donations").select("*"),
      supabase
        .from("profiles")
        .select("id, full_name, email, role, phone_primary, address"),
    ]);

    setLoading(false);
    if (rErr) {
      setFeedback({
        type: "danger",
        text: isAdmin ? rErr.message : "Could not load delivery tasks.",
      });
      return;
    }

    const donationMap = new Map((donationsData || []).map((d) => [d.id, d]));
    const profileMap = new Map((profilesData || []).map((p) => [p.id, p]));

    const enriched = (reqData || []).map((req) => ({
      ...req,
      donation: donationMap.get(req.donation_id) || null,
      requester: profileMap.get(req.requester_id) || null,
    }));

    setTasks(enriched);
  }, [user, isAdmin]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleAcceptTask = async (task) => {
    if (!supabase || !user || busyId) return;
    if (task.volunteer_id && task.volunteer_id !== user.id) {
      setFeedback({
        type: "warning",
        text: "Another volunteer already accepted this task.",
      });
      return;
    }

    setBusyId(task.id);
    const { error } = await supabase
      .from("donation_requests")
      .update({
        volunteer_id: user.id,
        status: "assigned",
      })
      .eq("id", task.id);

    setBusyId("");
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    setFeedback({ type: "success", text: "Delivery assigned to you." });
    await loadTasks();
  };

  const handleMarkPickedUp = async (task) => {
    if (!supabase || !user || busyId) return;
    if (task.volunteer_id !== user.id && !isAdmin) return;

    setBusyId(task.id);
    const { error } = await supabase
      .from("donation_requests")
      .update({ status: "picked_up" })
      .eq("id", task.id);

    setBusyId("");
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    setFeedback({
      type: "success",
      text: "Marked as Picked Up. Proceed to drop-off address.",
    });
    await loadTasks();
  };

  return (
    <div className="container py-5 awn-fade-up">
      <div className="mb-4">
        <span
          className="badge px-3 py-2 mb-2 d-inline-block fw-semibold"
          style={{
            backgroundColor: "#fff0e6",
            color: "#be5216",
            borderRadius: "18px 8px 18px 8px",
          }}
        >
          <span className="awn-tashkeel">عَوْنْ</span> • Volunteer Delivery Hub
        </span>
        <h3 className="fw-bold mb-0">
          Welcome, {profile?.full_name || "Volunteer"}
        </h3>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} rounded-4`}>
          {feedback.text}
        </div>
      )}

      <div className="awn-sculpt-card p-4">
        <h5 className="fw-bold mb-3">Pickup & Delivery Queue</h5>
        {loading ? (
          <p className="text-muted mb-0">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="text-muted mb-0">No delivery tasks in queue.</p>
        ) : (
          <div className="table-responsive awn-table-wrap">
            <table className="table awn-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Meal / Box</th>
                  <th>Pickup From</th>
                  <th>Deliver To</th>
                  <th>Code</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => {
                  const isMine = t.volunteer_id === user?.id;
                  const takenByOther = t.volunteer_id && !isMine;
                  const recipientName =
                    t.requester?.full_name || t.requester?.email || "Recipient";
                  const recipientRole =
                    t.requester?.role || t.requester_type || "recipient";
                  const recipientAddr =
                    t.requester?.address || "Drop-off address not set yet";

                  return (
                    <tr key={t.id}>
                      <td>
                        <div className="fw-bold">
                          {t.donation?.food_title || "Shared Item"}
                        </div>
                        <div className="small text-muted">
                          Qty: {t.requested_meals || 1}
                        </div>
                      </td>

                      <td className="small">
                        <div>
                          <strong>{t.donation?.donor_name || "-"}</strong>{" "}
                          {t.donation?.donor_phone
                            ? `• ${t.donation.donor_phone}`
                            : ""}
                        </div>
                        <div className="text-muted">
                          <strong>Pickup:</strong>{" "}
                          {t.donation?.pickup_address || "Flexible"}
                        </div>
                      </td>

                      <td className="small">
                        <div className="fw-bold">
                          {recipientName}{" "}
                          <span
                            className="badge rounded-pill ms-1"
                            style={{
                              backgroundColor: "#f5ede6",
                              color: "#2c1b18",
                            }}
                          >
                            {recipientRole}
                          </span>
                        </div>
                        <div className="text-muted">
                          <strong>Drop-off:</strong> {recipientAddr}
                        </div>
                      </td>

                      <td>
                        <code
                          className="fw-bold fs-6"
                          style={{ color: "#be5216" }}
                        >
                          {t.pickup_code}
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
                          {t.status}
                        </span>
                      </td>

                      <td>
                        {t.status === "done" ? (
                          <span className="small fw-bold text-success">
                            Completed ✓
                          </span>
                        ) : !t.volunteer_id && t.status === "pending" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-awn-orange awn-wave-btn px-3"
                            disabled={busyId === t.id}
                            onClick={() => handleAcceptTask(t)}
                          >
                            Accept Delivery
                          </button>
                        ) : isMine && t.status === "assigned" ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-awn-brown awn-wave-btn px-3"
                            disabled={busyId === t.id}
                            onClick={() => handleMarkPickedUp(t)}
                          >
                            Mark Picked Up
                          </button>
                        ) : isMine && t.status === "picked_up" ? (
                          <span className="small text-muted">
                            Awaiting recipient Done check
                          </span>
                        ) : takenByOther ? (
                          <span className="small text-muted">
                            Assigned to another volunteer
                          </span>
                        ) : (
                          <span className="small text-muted">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default VolunteerPanel;
