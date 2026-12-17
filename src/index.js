import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

import "./styles/awn-theme.css";
import AppShellHeader from "./components/AppShellHeader";

import { AuthProvider } from "./auth/AuthContext";
import { CartProvider } from "./context/CartContext";
import RoleGuard from "./auth/RoleGuard";
import SessionBar from "./auth/SessionBar";
import LoginPage from "./auth/LoginPage";
import RegisterPage from "./auth/RegisterPage";

import DonorPanel from "./role-views/DonorPanel";
import RecipientPanel from "./role-views/RecipientPanel";
import VolunteerPanel from "./role-views/VolunteerPanel";
import AdminDashboard from "./admin/AdminDashboard";

import Hero from "./Home/Hero";
import Impact from "./Home/Impact";
import AboutPage from "./About/AboutPage";
import HowItWorksPage from "./How it Works/HowItWorksPage";
import VolunteersPage from "./Volunteers/VolunteersPage";
import ContactPage from "./Contact/ContactPage";
import AllProducts from "./Products/AllProducts";
import AllCart from "./Cart/AllCart";
import Navbar from "./Temp/Navbar";
import Footer from "./Temp/Footer";

import AwnChatBot from "./components/AwnChatBot";

const HomeView = () => (
  <>
    <Hero />
    <Impact />
  </>
);

const router = (
  <BrowserRouter>
    <style>{`
      a, button, .btn, .nav-link, .navbar-brand {
        text-decoration: none !important;
      }
    `}</style>
    <AppShellHeader />
    <Routes>
      <Route path="/" element={<HomeView />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/volunteers" element={<VolunteersPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/products" element={<AllProducts />} />
      <Route path="/cart" element={<AllCart />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/registeration" element={<RegisterPage />} />

      <Route
        path="/donor"
        element={
          <RoleGuard allowedRoles={["donor", "admin"]}>
            <DonorPanel />
          </RoleGuard>
        }
      />
      <Route
        path="/recipient"
        element={
          <RoleGuard allowedRoles={["charity", "beneficiary", "admin"]}>
            <RecipientPanel />
          </RoleGuard>
        }
      />
      <Route
        path="/volunteer"
        element={
          <RoleGuard allowedRoles={["volunteer", "admin"]}>
            <VolunteerPanel />
          </RoleGuard>
        }
      />
      <Route
        path="/admin"
        element={
          <RoleGuard allowedRoles={["admin"]}>
            <AdminDashboard />
          </RoleGuard>
        }
      />
      <Route path="*" element={<HomeView />} />
    </Routes>
    <AwnChatBot />
    <Footer />
  </BrowserRouter>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <CartProvider>{router}</CartProvider>
  </AuthProvider>,
);
