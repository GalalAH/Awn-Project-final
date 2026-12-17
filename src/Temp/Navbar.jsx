import React from "react";
import { NavLink } from "react-router";

function Navbar() {
  return (
    <div>
      <nav className="navbar navbar-expand-lg navbar-hw" id="mainNav">
        <div className="container">
          <a className="hw-logo" href="#home">
            <span className="hw-logo-mark">
              <i className="bi bi-heart-fill" />
            </span>
            Awn<span className="dot">عَوْن </span>
          </a>
          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navMenu"
            aria-label="Toggle navigation"
          >
            <i className="bi bi-list fs-2" />
          </button>
          <div className="collapse navbar-collapse" id="navMenu">
            <ul className="navbar-nav nav-hw mx-auto mt-3 mt-lg-0">
              <li className="nav-item">
                <NavLink className="nav-link" to="/">
                  Home
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/about">
                  About
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/how">
                  How it Works
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/volunteers">
                  Volunteers
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/contact">
                  Contact
                </NavLink>
              </li>
            </ul>
            <NavLink
              to="/registeration"
              className="btn-hw-primary d-none d-lg-inline-flex mx-3" style={{background:"white",color:"black"}}
            >
              Login 
            </NavLink>
            <NavLink
              to="/donations"
              className="btn-hw-primary d-none d-lg-inline-flex" 
            >
              Join Us <i className="bi bi-arrow-right" />
            </NavLink>
          </div>
        </div>
      </nav>
    </div>
  );
}

export default Navbar;
