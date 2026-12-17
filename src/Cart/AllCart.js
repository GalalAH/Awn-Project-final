import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function makePickupCode() {
  return `AWN-${Math.floor(1000 + Math.random() * 9000)}`;
}

function AllCart() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { items, updateQty, removeFromCart, clearCart } = useCart();

  const [submitting, setSubmitting] = useState(false);
  const [generatedCodes, setGeneratedCodes] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  const handleCheckout = async () => {
    setErrorMsg("");
    if (!user) {
      navigate("/login");
      return;
    }
    if (!supabase || items.length === 0) return;

    setSubmitting(true);
    const createdCodes = [];

    for (const item of items) {
      const { data: fresh } = await supabase
        .from("surplus_donations")
        .select("id, remaining_meals, meals_count")
        .eq("id", item.id)
        .single();

      const currentRem = Number(
        fresh?.remaining_meals ?? fresh?.meals_count ?? item.maxMeals ?? 1,
      );
      const claimQty = Math.min(currentRem, Math.max(1, Number(item.qty) || 1));

      if (claimQty <= 0) continue;

      const code = makePickupCode();
      const { error: reqErr } = await supabase
        .from("donation_requests")
        .insert({
          donation_id: item.id,
          requester_id: user.id,
          requester_type:
            profile?.role === "charity" ? "charity" : "beneficiary",
          requested_meals: claimQty,
          status: "pending",
          pickup_code: code,
        });

      if (reqErr) {
        setSubmitting(false);
        setErrorMsg(reqErr.message || "Could not submit one or more items.");
        return;
      }

      const nextRem = Math.max(0, currentRem - claimQty);
      await supabase
        .from("surplus_donations")
        .update({
          remaining_meals: nextRem,
          status: nextRem === 0 ? "fully_claimed" : "available",
        })
        .eq("id", item.id);

      createdCodes.push({ title: item.food_title, qty: claimQty, code });
    }

    setSubmitting(false);
    setGeneratedCodes(createdCodes);
    clearCart();
  };

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold mb-0">Surplus Cart & Claim</h3>
        <Link to="/products" className="btn btn-outline-success rounded-pill">
          Browse More
        </Link>
      </div>

      {errorMsg && (
        <div className="alert alert-danger rounded-3" role="alert">
          {errorMsg}
        </div>
      )}

      {generatedCodes.length > 0 && (
        <div className="alert alert-success rounded-4 p-4 mb-4">
          <h5 className="fw-bold mb-2">Pickup Codes Generated!</h5>
          <ul className="mb-3">
            {generatedCodes.map((c, idx) => (
              <li key={idx}>
                <strong>{c.title}</strong> ({c.qty} meals) — Code:{" "}
                <code className="fw-bold fs-6">{c.code}</code>
              </li>
            ))}
          </ul>
          <Link to="/recipient" className="btn btn-sm btn-success">
            View My Requests & Mark Done
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 p-5 text-center">
          <p className="text-muted mb-3">Your surplus cart is empty.</p>
          <Link to="/products" className="btn btn-success px-4">
            Explore Available Surplus
          </Link>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div className="table-responsive">
            <table className="table align-middle mb-4">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Donor & Address</th>
                  <th>Quantity</th>
                  <th>Remove</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={item.image_url || "/style1.png"}
                          alt={item.food_title}
                          style={{
                            width: 56,
                            height: 56,
                            objectFit: "cover",
                            borderRadius: 10,
                          }}
                        />
                        <span className="fw-bold">{item.food_title}</span>
                      </div>
                    </td>
                    <td className="small">
                      <div>
                        <strong>{item.donor_name}</strong>{" "}
                        {item.donor_phone ? `• ${item.donor_phone}` : ""}
                      </div>
                      <div className="text-muted">{item.pickup_address}</div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQty(item.id, item.qty - 1)}
                        >
                          -
                        </button>
                        <span className="fw-bold">{item.qty}</span>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQty(item.id, item.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeFromCart(item.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            type="button"
            className="btn btn-success px-5 py-2 fw-semibold"
            disabled={submitting}
            onClick={handleCheckout}
          >
            {submitting
              ? "Generating Pickup Codes..."
              : "Confirm Claim & Get Pickup Code"}
          </button>
        </div>
      )}
    </div>
  );
}

export default AllCart;
