import React from "react";
import { NavLink } from "react-router";
import Navbar from "../Temp/Navbar";
import Footer from "../Temp/Footer";

function HowItWorksPage() {
  return (
    <div>
      <section className="section-pad">
        <div className="container">
          <h1 className="section-title text-center mb-5">How Awn works</h1>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="hiw-step h-100">
                <h2 className="h5 font-display fw-bold">
                  <i className="bi bi-shop me-2" aria-hidden="true" />
                  Donor
                </h2>
                <ol className="ps-3 mb-0 text-muted">
                  <li className="mb-2">Sign up &amp; get verified</li>
                  <li className="mb-2">Post surplus food</li>
                  <li className="mb-2">Accept a charity request</li>
                  <li className="mb-2">Hand over with pickup code</li>
                </ol>
              </div>
            </div>
            <div className="col-md-4">
              <div className="hiw-step h-100">
                <h2 className="h5 font-display fw-bold">
                  <i className="bi bi-building me-2" aria-hidden="true" />
                  Charity
                </h2>
                <ol className="ps-3 mb-0 text-muted">
                  <li className="mb-2">Get verified</li>
                  <li className="mb-2">Browse donations</li>
                  <li className="mb-2">Request what you need</li>
                  <li className="mb-2">Collect or get it delivered</li>
                </ol>
              </div>
            </div>
            <div className="col-md-4">
              <div className="hiw-step h-100">
                <h2 className="h5 font-display fw-bold">
                  <i className="bi bi-bicycle me-2" aria-hidden="true" />
                  Volunteer
                </h2>
                <ol className="ps-3 mb-0 text-muted">
                  <li className="mb-2">Sign up</li>
                  <li className="mb-2">Pick a delivery task</li>
                  <li className="mb-2">Deliver &amp; update status</li>
                  <li className="mb-2">View delivery history</li>
                </ol>
              </div>
            </div>
          </div>
          <div className="text-center mt-5">
            <NavLink className="btn-hw-primary" to="/register">
              Get started
            </NavLink>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HowItWorksPage;
