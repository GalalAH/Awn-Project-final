import React from "react";
import { Link } from "react-router-dom";
import { HeartHandshake, MapPin, Mail, Phone } from "lucide-react";

function Footer() {
  return (
    <footer className="awn-petrol-footer pt-5 pb-4">
      <div className="container">
        <div className="row g-4 pb-4">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="awn-brand-emblem">
                <HeartHandshake size={18} />
              </span>
              <span
                className="fw-bold fs-4"
                style={{ fontFamily: "Fraunces, serif", color: "#fffaf5" }}
              >
                Awn <span className="awn-tashkeel">عَوْنْ</span>
              </span>
            </div>
            <p
              className="small mb-0"
              style={{ color: "rgba(248, 244, 239, 0.76)" }}
            >
              Connecting generous kitchens, charities, and volunteers to share
              fresh meals and boxes quickly, transparently, and with dignity.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="fw-bold mb-3" style={{ color: "#ff9b5e" }}>
              Explore
            </h6>
            <ul className="list-unstyled d-grid gap-2 small">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/products">Meals & Boxes</Link>
              </li>
              <li>
                <Link to="/how-it-works">How it Works</Link>
              </li>
              <li>
                <Link to="/about">About</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="fw-bold mb-3" style={{ color: "#ff9b5e" }}>
              Roles
            </h6>
            <ul className="list-unstyled d-grid gap-2 small">
              <li>
                <Link to="/donor">Donor Space</Link>
              </li>
              <li>
                <Link to="/recipient">Recipient & Charity</Link>
              </li>
              <li>
                <Link to="/volunteer">Volunteer Delivery</Link>
              </li>
              <li>
                <Link to="/admin">Admin Center</Link>
              </li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="fw-bold mb-3" style={{ color: "#ff9b5e" }}>
              Get in Touch
            </h6>
            <div
              className="d-grid gap-2 small"
              style={{ color: "rgba(248, 244, 239, 0.8)" }}
            >
              <div className="d-flex align-items-center gap-2">
                <MapPin size={15} style={{ color: "#ff9b5e" }} />
                <span>Cairo, Egypt</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Mail size={15} style={{ color: "#ff9b5e" }} />
                <span>hello@awn.org</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <Phone size={15} style={{ color: "#ff9b5e" }} />
                <span>+20 121 166 7744</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="pt-3 border-top d-flex flex-wrap justify-content-between align-items-center small gap-2"
          style={{
            borderColor: "rgba(255, 255, 255, 0.12) !important",
            color: "rgba(248, 244, 239, 0.65)",
          }}
        >
          <span>
            © {new Date().getFullYear()} Awn (عَوْنْ). All rights reserved.
          </span>
          <span>Built for community food sharing.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
