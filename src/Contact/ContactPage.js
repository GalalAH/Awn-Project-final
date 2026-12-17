import React from "react";
import Navbar from "../Temp/Navbar";
import Footer from "../Temp/Footer";

function ContactPage() {
  return (
    <div>
      <section className="section-pad bg-white" id="contact">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 640 }}>
            <span className="eyebrow">
              <i className="bi bi-envelope-fill" /> Get In Touch
            </span>
            <h2
              className="section-title mt-3"
              style={{ fontSize: "clamp(1.8rem,3.2vw,2.5rem)" }}
            >
              We'd love to hear from you
            </h2>
          </div>
          <div className="row g-5">
            <div className="col-lg-5 contact-card">
              <div className="contact-info-item">
                <span className="ic">
                  <i className="bi bi-geo-alt-fill" />
                </span>
                <div>
                  <strong>Our Office</strong>
                  <div className="text-muted small">Cairo, Egypt</div>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="ic">
                  <i className="bi bi-envelope-fill" />
                </span>
                <div>
                  <strong>Email Us</strong>
                  <div className="text-muted small">hello@awn.org</div>
                </div>
              </div>
              <div className="contact-info-item">
                <span className="ic">
                  <i className="bi bi-telephone-fill" />
                </span>
                <div>
                  <strong>Call Us</strong>
                  <div className="text-muted small">+(20) 1211667744</div>
                </div>
              </div>
              <div className="map-placeholder">
                <i className="bi bi-pin-map-fill me-2" /> Map Embed Placeholder
              </div>
            </div>
            <div className="col-lg-7">
              <div className="contact-card">
                <form id="contactForm" noValidate>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label
                        className="form-label small fw-semibold"
                        htmlFor="cf-name"
                      >
                        Full Name
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-hw"
                        id="cf-name"
                        placeholder="Jane Doe"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label
                        className="form-label small fw-semibold"
                        htmlFor="cf-email"
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        className="form-control form-control-hw"
                        id="cf-email"
                        placeholder="jane@example.com"
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label
                        className="form-label small fw-semibold"
                        htmlFor="cf-subject"
                      >
                        Subject
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-hw"
                        id="cf-subject"
                        placeholder="How can we help?"
                      />
                    </div>
                    <div className="col-12">
                      <label
                        className="form-label small fw-semibold"
                        htmlFor="cf-message"
                      >
                        Message
                      </label>
                      <textarea
                        className="form-control form-control-hw"
                        id="cf-message"
                        rows={4}
                        placeholder="Tell us more…"
                        required
                        defaultValue={""}
                      />
                    </div>
                    <div className="col-12">
                      <button
                        type="submit"
                        className="btn-hw-primary w-100 justify-content-center"
                      >
                        Send Message <i className="bi bi-send" />
                      </button>
                    </div>
                    <div
                      className="col-12"
                      id="formStatus"
                      role="status"
                      aria-live="polite"
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
