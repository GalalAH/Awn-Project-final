import React from "react";

function Impact() {
  return (
    <div>
      <section className="section-pad pt-0" id="impact">
        <div className="container">
          <div className="stats-band">
            <div className="row g-0">
              <div className="col-lg-4 col-md-3 stat-item">
                <div className="stat-num">
                  <span className="counter" data-target={184000}>
                    184,000
                  </span>
                  +
                </div>
                <div className="stat-label">Meals Served</div>
              </div>
              <div className="col-lg-4 col-md-3 stat-item">
                <div className="stat-num">
                  <span className="counter" data-target={52300}>
                    52,500
                  </span>
                  +
                </div>
                <div className="stat-label">Children Helped</div>
              </div>
              <div className="col-lg-4 col-md-3 stat-item">
                <div className="stat-num">
                  <span className="counter" data-target={3800}>
                    
                  </span>
                  +3,800
                </div>
                <div className="stat-label">Active Volunteers</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Impact;
