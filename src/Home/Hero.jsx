import React from "react";
import { NavLink } from "react-router";

function Hero() {
  return (
    <div>
      <header className="hero" id="home">
        <div className="hero-glow" />
        <span className="blob blob-1" />
        <span className="blob blob-2" />
        <span className="blob blob-3" />
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="eyebrow">
                <i className="bi bi-stars" /> 128,400+ Lives Touched This Year
              </span>
              <h1 className="hero-title mt-4">
                A small action becomes{" "}
                <span className="accent-underline">
                  someone's
                  <svg viewBox="0 0 200 14" preserveAspectRatio="none">
                    <path
                      d="M2 10 Q 50 2 100 8 T 198 6"
                      stroke="#F59E0B"
                      strokeWidth={5}
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                whole tomorrow.
              </h1>
              <p className="hero-lead mt-4">
                A little kindness can change a life. Awn connects people who
                want to help with those who need it most, making donations
                easier, more transparent, and more impactful. Every contribution
                brings us one step closer to a better tomorrow.
              </p>

              <div className="d-flex align-items-center gap-3 mt-5">
                <div className="hero-avatars">
                  <img
                    src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop&auto=format"
                    alt="Donor"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&auto=format"
                    alt="Donor"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&auto=format"
                    alt="Donor"
                  />
                </div>
                <div>
                  <div
                    className="fw-bold font-display"
                    style={{ fontSize: ".9rem" }}
                  >
                    12,600+ donors
                  </div>
                  <div className="text-muted" style={{ fontSize: ".8rem" }}>
                    trust Hopewell with their giving
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-media">
                <div className="hero-media-frame">
                  <img
                    src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=900&h=1000&fit=crop&auto=format"
                    alt="Children supported by Hopewell smiling"
                    loading="lazy"
                  />
                </div>
                <div className="float-card float-card-1">
                  <span className="fc-icon">
                    <i className="bi bi-cup-hot-fill" />
                  </span>
                  <div>
                    <div className="fc-val">42,180</div>
                    <div className="fc-label">Meals served today</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}

export default Hero;
