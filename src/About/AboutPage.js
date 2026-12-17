import React from "react";
import Navbar from "../Temp/Navbar";
import Footer from "../Temp/Footer";

function AboutPage() {
  return (
    <div>
      <section className="section-pad" id="about">
        <div className="container contact-card about-card">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="about-collage">
                <div className="img-a">
                  <img
                    src="https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800&h=650&fit=crop&auto=format"
                    alt="Volunteers distributing supplies"
                    loading="lazy"
                  />
                </div>
                <div className="img-b">
                  <img
                    src="https://images.unsplash.com/photo-1593113630400-ea4288922497?w=500&h=500&fit=crop&auto=format"
                    alt="Child receiving school supplies"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <span className="eyebrow">
                <i className="bi bi-flag-fill" /> Our Story
              </span>
              <h2
                className="section-title mt-3 mb-3"
                style={{ fontSize: "clamp(1.7rem,3vw,2.4rem)" }}
              >
                We believe every act of kindness can change a life.
              </h2>
              <p className="section-sub">
                Awn was created with a simple mission: to make giving easier,
                more transparent, and more impactful. We connect generous people
                with verified charitable causes, helping communities access the
                support they need and turning compassion into meaningful change.
              </p>
              <ul className="about-list mt-3">
                <li>
                  <span className="ic">
                    <i className="bi bi-eye-fill" />
                  </span>
                  <div>
                    <strong>Full transparency</strong>
                    <div className="text-muted small">
                      Know how your contributions make a difference and stay
                      informed about the impact of your generosity.
                    </div>
                  </div>
                </li>
                <li>
                  <span className="ic">
                    <i className="bi bi-patch-check-fill" />
                  </span>
                  <div>
                    <strong>Verified Charitable Causes</strong>
                    <div className="text-muted small">
                      We focus on connecting donors with trusted initiatives and
                      organizations working to support those in need.
                    </div>
                  </div>
                </li>
                <li>
                  <span className="ic">
                    <i className="bi bi-globe-americas" />
                  </span>
                  <div>
                    <strong>Community-Driven Impact</strong>
                    <div className="text-muted small">
                      Bringing people together to support local communities
                      through donations, kindness, and collective action.
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
