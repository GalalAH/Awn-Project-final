import React, { useEffect, useState, useCallback } from "react";
import { PlusCircle, Trash2, ImagePlus, X, UserCheck } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../auth/AuthContext";

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function DonorPanel() {
  const { user, profile, refreshProfile } = useAuth();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Publish Food Surplus fields
  const [foodTitle, setFoodTitle] = useState("");
  const [foodCategory, setFoodCategory] = useState("Meals");
  const [mealsCount, setMealsCount] = useState(15);
  const [pickupStart, setPickupStart] = useState("");
  const [pickupEnd, setPickupEnd] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  // Donor Name & Contact Details fields
  const [donorName, setDonorName] = useState("");
  const [donorType, setDonorType] = useState("Individual Donor");
  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");

  useEffect(() => {
    if (profile) {
      setDonorName(
        (prev) => prev || profile.full_name || profile.venue_name || "",
      );
      setDonorType((prev) => prev || profile.donor_type || "Individual Donor");
      setPhonePrimary((prev) => prev || profile.phone_primary || "");
      setPhoneSecondary((prev) => prev || profile.phone_secondary || "");
      setPickupAddress((prev) => prev || profile.address || "");
    }
  }, [profile]);

  const loadDonations = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("surplus_donations")
      .select("*")
      .eq("donor_id", user.id)
      .order("created_at", { ascending: false });

    setLoading(false);
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }
    setDonations(data || []);
  }, [user]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!supabase || !user || savingDetails) return;
    setSavingDetails(true);
    setFeedback({ type: "", text: "" });

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: donorName.trim() || profile?.full_name,
        donor_type: donorType,
        phone_primary: phonePrimary.trim() || null,
        phone_secondary: phoneSecondary.trim() || null,
      })
      .eq("id", user.id);

    setSavingDetails(false);
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    if (refreshProfile) await refreshProfile();
    setFeedback({ type: "success", text: "Donor contact details saved." });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearFile = () => {
    setImageFile(null);
    setPreviewUrl("");
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!supabase || !user || submitting) return;

    const count = Math.max(1, Number(mealsCount || 1));
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    let finalImage = "/style1.png";

    if (imageFile) {
      const ext = imageFile.name.split(".").pop() || "jpg";
      const filePath = `donations/${user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("surplus-images")
        .upload(filePath, imageFile, { upsert: true });

      if (!uploadErr) {
        const { data: pubData } = supabase.storage
          .from("surplus-images")
          .getPublicUrl(filePath);
        if (pubData?.publicUrl) finalImage = pubData.publicUrl;
      } else {
        finalImage = await fileToDataUrl(imageFile);
      }
    }

    const { error } = await supabase.from("surplus_donations").insert({
      donor_id: user.id,
      food_title: foodTitle.trim(),
      food_category: foodCategory,
      meals_count: count,
      remaining_meals: count,
      pickup_start: pickupStart || null,
      pickup_end: pickupEnd || null,
      pickup_address: pickupAddress.trim() || null,
      donor_name: donorName.trim() || profile?.full_name || "Donor",
      donor_type: donorType,
      donor_phone: phonePrimary.trim() || null,
      image_url: finalImage,
      status: "available",
    });

    setSubmitting(false);
    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }

    setFoodTitle("");
    setMealsCount(15);
    setPickupStart("");
    setPickupEnd("");
    handleClearFile();
    setFeedback({ type: "success", text: "Food surplus published." });
    await loadDonations();
  };

  const handleDelete = async (id) => {
    if (!supabase || !user) return;
    await supabase.from("donation_requests").delete().eq("donation_id", id);
    const { error } = await supabase
      .from("surplus_donations")
      .delete()
      .eq("id", id)
      .eq("donor_id", user.id);

    if (error) {
      setFeedback({ type: "danger", text: error.message });
      return;
    }
    setFeedback({ type: "success", text: "Batch deleted." });
    await loadDonations();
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
          <span className="awn-tashkeel">عَوْنْ</span> • Donor Space
        </span>
        <h3 className="fw-bold mb-0">
          Welcome, {donorName || profile?.full_name || "Donor"}
        </h3>
      </div>

      {feedback.text && (
        <div className={`alert alert-${feedback.type} rounded-4`}>
          {feedback.text}
        </div>
      )}

      <div className="row g-4 align-items-start mb-4">
        {/* Left: Publish Food Surplus */}
        <div className="col-lg-6">
          <div className="awn-sculpt-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <PlusCircle size={20} style={{ color: "#e06d2b" }} />
              <span>Publish Food Surplus</span>
            </h5>

            <form onSubmit={handlePublish} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-bold">
                  Food / Meals Description
                </label>
                <input
                  type="text"
                  className="form-control awn-input"
                  placeholder="e.g., 25 packed rice & chicken meals"
                  value={foodTitle}
                  onChange={(e) => setFoodTitle(e.target.value)}
                  required
                />
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">Category</label>
                  <select
                    className="form-select awn-input"
                    value={foodCategory}
                    onChange={(e) => setFoodCategory(e.target.value)}
                  >
                    <option value="Meals">Meals</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Grocery Boxes">Grocery Boxes</option>
                  </select>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">
                    Meals Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control awn-input"
                    value={mealsCount}
                    onChange={(e) => setMealsCount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">
                    Pickup Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    className="form-control awn-input"
                    value={pickupStart}
                    onChange={(e) => setPickupStart(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">
                    Pickup End Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    className="form-control awn-input"
                    value={pickupEnd}
                    onChange={(e) => setPickupEnd(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-bold">
                  Pickup Address (Location / Street / Area)
                </label>
                <input
                  type="text"
                  className="form-control awn-input"
                  placeholder="e.g., New Cairo, 5th Settlement, Street 90"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  required
                />
              </div>

              <div
                className="p-3 rounded-4"
                style={{
                  backgroundColor: "#fdf8f3",
                  border: "1.5px dashed rgba(224, 109, 43, 0.45)",
                }}
              >
                <label className="form-label small fw-bold d-flex align-items-center gap-2 mb-2">
                  <ImagePlus size={16} style={{ color: "#e06d2b" }} />
                  <span>Choose Photo from Gallery / Computer</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-control form-control-sm awn-input"
                  onChange={handleFileChange}
                />

                {previewUrl && (
                  <div className="mt-3 position-relative">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="awn-sculpt-img"
                      style={{ height: 150 }}
                    />
                    <button
                      type="button"
                      onClick={handleClearFile}
                      className="btn btn-sm btn-dark rounded-circle p-1 position-absolute top-0 end-0 m-2"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-awn-orange awn-wave-btn px-4 py-2 align-self-start"
                disabled={submitting}
              >
                {submitting ? "Publishing..." : "Publish Surplus"}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Donor Name & Contact Details */}
        <div className="col-lg-6">
          <div className="awn-sculpt-card p-4">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <UserCheck size={20} style={{ color: "#2c1b18" }} />
              <span>Donor Name & Contact Details</span>
            </h5>

            <form onSubmit={handleSaveDetails} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-bold">
                  Donor / Display Name
                </label>
                <input
                  type="text"
                  className="form-control awn-input"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label small fw-bold">Donor Type</label>
                <select
                  className="form-select awn-input"
                  value={donorType}
                  onChange={(e) => setDonorType(e.target.value)}
                >
                  <option value="Individual Donor">Individual Donor</option>
                  <option value="Restaurant & Kitchen">
                    Restaurant & Kitchen
                  </option>
                  <option value="Bakery & Cafe">Bakery & Cafe</option>
                  <option value="Event & Catering">Event & Catering</option>
                </select>
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">
                    Primary Contact Phone
                  </label>
                  <input
                    type="tel"
                    className="form-control awn-input"
                    placeholder="01xxxxxxxxx"
                    value={phonePrimary}
                    onChange={(e) => setPhonePrimary(e.target.value)}
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-bold">
                    Secondary Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    className="form-control awn-input"
                    placeholder="01xxxxxxxxx"
                    value={phoneSecondary}
                    onChange={(e) => setPhoneSecondary(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-awn-brown awn-wave-btn px-4 py-2 align-self-start"
                disabled={savingDetails}
              >
                {savingDetails ? "Saving..." : "Save Details"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Published Batches Table */}
      <div className="awn-sculpt-card p-4">
        <h5 className="fw-bold mb-3">My Published Surplus</h5>
        {loading ? (
          <p className="text-muted mb-0">Loading...</p>
        ) : donations.length === 0 ? (
          <p className="text-muted mb-0">No published surplus batches yet.</p>
        ) : (
          <div className="table-responsive awn-table-wrap">
            <table className="table awn-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Food / Meals</th>
                  <th>Remaining / Total</th>
                  <th>Pickup Address</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => {
                  const rem = Number(d.remaining_meals ?? d.meals_count ?? 0);
                  return (
                    <tr key={d.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={d.image_url || "/style1.png"}
                            alt={d.food_title}
                            style={{
                              width: 46,
                              height: 46,
                              objectFit: "cover",
                              borderRadius: "14px 6px 14px 6px",
                            }}
                          />
                          <div>
                            <div className="fw-bold">{d.food_title}</div>
                            <div className="small text-muted">
                              {d.food_category}
                            </div>
                          </div>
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
                          onClick={() => handleDelete(d.id)}
                          title="Delete"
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
        )}
      </div>
    </div>
  );
}

export default DonorPanel;
