import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, MapPin } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function makePickupCode() {
  return `AWN-${Math.floor(1000 + Math.random() * 9000)}`;
}

function RecipientPanel() {
  const { user, profile, refreshProfile } = useAuth();
  const { addToCart, totalItemsCount } = useCart();

  const [donations, setDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [qtyMap, setQtyMap] = useState({});
  const [addedMap, setAddedMap] = useState({});
  const [recipientAddress, setRecipientAddress] = useState(
    profile?.address || "",
  );
  const [savingAddr, setSavingAddr] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    if (profile?.address !== undefined) {
      setRecipientAddress(profile.address || "");
    }
  }, [profile]);

  const loadData = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data: donationsData, error: dErr } = await supabase
      .from("surplus_donations")
      .select("*")
      .order("created_at", { ascending: false });

    if (dErr) {
      setLoading(false);
      setFeedback({ type: "danger", text: dErr.message });
      return;
    }

    const availableList = (donationsData || []).filter((d) => {
      const rem = Number(d.remaining_meals ?? d.meals_count ?? 0);
      return rem > 0 && d.status !== "done" && d.status !== "fully_claimed";
    });
    setDonations(availableList);

    const { data: reqData, error: rErr } = await supabase
      .from("donation_requests")
      .select("*")
      .eq("requester_id", user.id)
      .order("created_at", { ascending: false });

    setLoading(false);
    if (rErr) {
      setFeedback({ type: "danger", text: rErr.message });
      return;
    }

    const donationMap = new Map((donationsData || []).map((d) => [d.id, d]));
    const enriched = (reqData || []).map((r) => ({
      ...r,
      donation: donationMap.get(r.donation_id) || null,
    }));
    setMyRequests(enriched);
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!supabase || !user || savingAddr) return;
    setSavingAddr(true);

    const { error } = await supabase
      .from("profiles")
      .update({ address: recipientAddress.trim() || null })
      .eq("id", user.id);

    setSavingAddr(false);
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    if (refreshProfile) await refreshProfile();
    setFeedback({
      type: "success",
      text: "Drop-off address saved for volunteers.",
    });
  };

  const handleAddToCartClick = (item, maxRem) => {
    const chosen = Math.min(maxRem, Math.max(1, Number(qtyMap[item.id] || 1)));
    addToCart(item, chosen);
    setAddedMap((prev) => ({ ...prev, [item.id]: true }));
    setTimeout(() => {
      setAddedMap((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  const handleRequestNow = async (donation) => {
    if (!supabase || !user || busyId) return;

    const currentRemaining = Number(
      donation.remaining_meals ?? donation.meals_count ?? 1,
    );
    const desiredQty = Math.min(
      currentRemaining,
      Math.max(1, Number(qtyMap[donation.id] || 1)),
    );

    if (currentRemaining <= 0 || desiredQty > currentRemaining) {
      setFeedback({
        type: "warning",
        text: `Only ${currentRemaining} portion(s) available.`,
      });
      return;
    }

    setBusyId(donation.id);
    const code = makePickupCode();
    const nextRemaining = Math.max(0, currentRemaining - desiredQty);
    const nextStatus = nextRemaining === 0 ? "fully_claimed" : "available";

    const { error: reqErr } = await supabase.from("donation_requests").insert({
      donation_id: donation.id,
      requester_id: user.id,
      requester_type: profile?.role === "charity" ? "charity" : "beneficiary",
      requested_meals: desiredQty,
      status: "pending",
      pickup_code: code,
    });

    if (reqErr) {
      setBusyId("");
      setFeedback({ type: "danger", text: reqErr.message });
      return;
    }

    const { error: updErr } = await supabase
      .from("surplus_donations")
      .update({
        remaining_meals: nextRemaining,
        status: nextStatus,
      })
      .eq("id", donation.id);

    setBusyId("");
    if (updErr) {
      setFeedback({ type: "danger", text: updErr.message });
      return;
    }

    setFeedback({
      type: "success",
      text: `Request confirmed! Pickup code: ${code}`,
    });
    await loadData();
  };

  const handleMarkDone = async (reqItem) => {
    if (!supabase || !user || busyId || reqItem.status !== "picked_up") return;
    setBusyId(reqItem.id);

    const { error } = await supabase
      .from("donation_requests")
      .update({ status: "done" })
      .eq("id", reqItem.id)
      .eq("requester_id", user.id);

    if (error) {
      setBusyId("");
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    if (
      reqItem.donation_id &&
      Number(reqItem.donation?.remaining_meals ?? 0) === 0
    ) {
      await supabase
        .from("surplus_donations")
        .update({ status: "done" })
        .eq("id", reqItem.donation_id);
    }

    setBusyId("");
    setFeedback({ type: "success", text: "Receipt marked as Done." });
    await loadData();
  };

  const handleCancelRequest = async (reqItem) => {
    if (!supabase || !user || busyId || reqItem.status === "done") return;
    setBusyId(reqItem.id);

    const restored = Number(reqItem.requested_meals || 1);
    const { error: delErr } = await supabase
      .from("donation_requests")
      .delete()
      .eq("id", reqItem.id)
      .eq("requester_id", user.id);

    if (delErr) {
      setBusyId("");
      setFeedback({ type: "danger", text: delErr.message });
      return;
    }

    if (reqItem.donation_id && reqItem.donation) {
      const cap = Number(reqItem.donation.meals_count ?? 9999);
      const currRem = Number(reqItem.donation.remaining_meals ?? 0);
      const nextRem = Math.min(cap, currRem + restored);

      await supabase
        .from("surplus_donations")
        .update({
          remaining_meals: nextRem,
          status: "available",
        })
        .eq("id", reqItem.donation_id);
    }

    setBusyId("");
    setFeedback({ type: "info", text: "Request cancelled." });
    await loadData();
  };

  return (
    <div className="container py-5 awn-fade-up">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <span
            className="badge px-3 py-2 mb-2 d-inline-block fw-semibold"
            style={{
              backgroundColor: "#fff0e6",
              color: "#be5216",
              borderRadius: "18px 8px 18px 8px",
            }}
          >
            <span className="awn-tashkeel">عَوْنْ</span> •{" "}
            {profile?.role || "recipient"}
          </span>
          <h3 className="fw-bold mb-0">
            Welcome, {profile?.full_name || "Charity Partner"}
          </h3>
        </div>

        <Link
          to="/cart"
          className="btn btn-awn-brown awn-wave-btn px-4 py-2 d-inline-flex align-items-center gap-2"
        >
          <ShoppingBag size={16} />
          <span>Basket ({totalItemsCount || 0})</span>
        </Link>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} rounded-4`}>
          {feedback.text}
        </div>
      )}

      <div className="awn-sculpt-card p-4 mb-4">
        <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
          <MapPin size={17} style={{ color: "#e06d2b" }} />
          <span>Delivery / Drop-off Address</span>
        </h6>
        <form
          onSubmit={handleSaveAddress}
          className="row g-2 align-items-center"
        >
          <div className="col-md-9">
            <input
              type="text"
              className="form-control awn-input"
              placeholder="Enter charity or delivery address for volunteers"
              value={recipientAddress}
              onChange={(e) => setRecipientAddress(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <button
              type="submit"
              className="btn btn-awn-brown awn-wave-btn w-100 py-2"
              disabled={savingAddr}
            >
              {savingAddr ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      </div>

      <div className="awn-sculpt-card p-4 mb-4">
        <h5 className="fw-bold mb-3">Available Meals & Boxes</h5>
        {loading ? (
          <p className="text-muted mb-0">Loading...</p>
        ) : donations.length === 0 ? (
          <p className="text-muted mb-0">No available meals right now.</p>
        ) : (
          <div className="row g-4">
            {donations.map((item) => {
              const rem = Math.max(
                1,
                Number(item.remaining_meals ?? item.meals_count ?? 1),
              );
              const chosenQty = Math.min(
                rem,
                Math.max(1, Number(qtyMap[item.id] || 1)),
              );
              const isBusy = busyId === item.id;

              return (
                <div key={item.id} className="col-md-6 col-lg-4">
                  <div className="awn-sculpt-card h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="awn-sculpt-img-wrap">
                        <img
                          src={item.image_url || "/style1.png"}
                          alt={item.food_title}
                          className="awn-sculpt-img"
                        />
                      </div>
                      <div className="p-4 pb-2">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span
                            className="badge px-3 py-1 fw-bold"
                            style={{
                              backgroundColor: "#fff0e6",
                              color: "#be5216",
                              borderRadius: "14px 6px 14px 6px",
                            }}
                          >
                            {rem} left
                          </span>
                          <span
                            className="badge px-3 py-1 fw-semibold"
                            style={{
                              backgroundColor: "#f5ede6",
                              color: "#2c1b18",
                              borderRadius: "14px 6px 14px 6px",
                            }}
                          >
                            {item.food_category || "Meals"}
                          </span>
                        </div>
                        <h5 className="fw-bold mb-1">{item.food_title}</h5>
                        <div className="small text-muted">
                          <strong>Pickup:</strong>{" "}
                          {item.pickup_address || "Flexible"}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-2">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <input
                          type="number"
                          min="1"
                          max={rem}
                          className="form-control awn-input py-1 text-center"
                          style={{ width: 76 }}
                          value={chosenQty}
                          onChange={(e) =>
                            setQtyMap((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-awn-brown awn-wave-btn flex-fill py-2"
                          onClick={() => handleAddToCartClick(item, rem)}
                        >
                          {addedMap[item.id] ? "Added ✓" : "Add to Cart"}
                        </button>
                      </div>

                      <button
                        type="button"
                        className="btn btn-awn-orange awn-wave-btn w-100 py-2"
                        disabled={isBusy}
                        onClick={() => handleRequestNow(item)}
                      >
                        {isBusy ? "Processing..." : "Request & Get Code"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="awn-sculpt-card p-4">
        <h5 className="fw-bold mb-3">My Requests & Pickup Codes</h5>
        {myRequests.length === 0 ? (
          <p className="text-muted mb-0">No requests yet.</p>
        ) : (
          <div className="table-responsive awn-table-wrap">
            <table className="table awn-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Meal / Box</th>
                  <th>Qty</th>
                  <th>Pickup Code</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {myRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="fw-bold">
                      {r.donation?.food_title || "Shared Item"}
                    </td>
                    <td>{r.requested_meals || 1}</td>
                    <td>
                      <code
                        className="fw-bold fs-6"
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
                    <td>
                      {r.status === "done" ? (
                        <span className="small fw-bold text-success">
                          Completed ✓
                        </span>
                      ) : r.status === "picked_up" ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-awn-orange awn-wave-btn px-3"
                          disabled={busyId === r.id}
                          onClick={() => handleMarkDone(r)}
                        >
                          Mark as Done
                        </button>
                      ) : (
                        <div className="d-flex align-items-center gap-2">
                          <span className="small text-muted">
                            {r.status === "assigned"
                              ? "Volunteer on way to pickup"
                              : "Waiting for volunteer"}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-pill"
                            disabled={busyId === r.id}
                            onClick={() => handleCancelRequest(r)}
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecipientPanel;
