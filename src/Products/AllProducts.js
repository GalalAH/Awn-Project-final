import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Check } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function AllProducts() {
  const { user } = useAuth();
  const { addToCart, totalItemsCount } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchSurplus() {
      if (!supabase) {
        if (active) setLoading(false);
        return;
      }
      const { data } = await supabase
        .from("surplus_donations")
        .select("*")
        .order("created_at", { ascending: false });

      if (active) {
        const available = (data || []).filter((d) => {
          const rem = Number(d.remaining_meals ?? d.meals_count ?? 0);
          return rem > 0 && d.status !== "done" && d.status !== "fully_claimed";
        });
        setProducts(available);
        setLoading(false);
      }
    }
    fetchSurplus();
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = (item) => {
    addToCart(item, 1);
    setAddedId(item.id);
    setTimeout(() => setAddedId(""), 1500);
  };

  return (
    <div className="container py-5">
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
            <span className="awn-tashkeel">عَوْنْ</span> • Fresh Shared Meals
          </span>
          <h3 className="fw-bold mb-0">Available Meals & Boxes</h3>
        </div>

        {user && (
          <Link
            to="/cart"
            className="btn btn-awn-brown awn-wave-btn px-4 py-2 d-inline-flex align-items-center gap-2"
          >
            <ShoppingBag size={17} />
            <span>Basket ({totalItemsCount || 0})</span>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">Loading...</div>
      ) : products.length === 0 ? (
        <div className="awn-sculpt-card p-5 text-center text-muted">
          No shared meals available right now.
        </div>
      ) : (
        <div className="row g-4">
          {products.map((item) => {
            const rem = Number(item.remaining_meals ?? item.meals_count ?? 1);
            const isAdded = addedId === item.id;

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
                            backgroundColor: "#f3ece8",
                            color: "#3e2723",
                            borderRadius: "14px 6px 14px 6px",
                          }}
                        >
                          {item.food_category || "Meals"}
                        </span>
                      </div>

                      <h5 className="fw-bold mb-2">{item.food_title}</h5>
                      <div className="small mb-1" style={{ color: "#4e342e" }}>
                        <strong>Donor:</strong> {item.donor_name || "Donor"}{" "}
                        {item.donor_phone ? `• ${item.donor_phone}` : ""}
                      </div>
                      <div className="small" style={{ color: "#6d4c41" }}>
                        <strong>Pickup:</strong>{" "}
                        {item.pickup_address || "Flexible address"}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-2">
                    <button
                      type="button"
                      className={`btn awn-wave-btn w-100 py-2 d-flex align-items-center justify-content-center gap-2 ${
                        isAdded ? "btn-awn-brown" : "btn-awn-orange"
                      }`}
                      onClick={() => handleAdd(item)}
                    >
                      {isAdded ? (
                        <Check size={18} />
                      ) : (
                        <ShoppingBag size={18} />
                      )}
                      <span>{isAdded ? "Added to Basket" : "Add to Cart"}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AllProducts;
