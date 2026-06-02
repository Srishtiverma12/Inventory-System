import React from "react";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LayoutDashboard, Package, Users, ShoppingCart, BarChart2 } from "lucide-react";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";

const PAGE_TITLES = {
  "/": { title: "Dashboard", sub: "Overview & key metrics" },
  "/products": { title: "Products", sub: "Manage product catalogue & inventory" },
  "/customers": { title: "Customers", sub: "Manage customer records" },
  "/orders": { title: "Orders", sub: "Track and manage orders" },
};

function Shell() {
  const location = useLocation();
  const info = PAGE_TITLES[location.pathname] || { title: "InventoryPro", sub: "" };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>InventoryPro</h1>
          <span>Management System</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          <NavLink to="/" end className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <LayoutDashboard /> Dashboard
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <Package /> Products
          </NavLink>
          <NavLink to="/customers" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <Users /> Customers
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <ShoppingCart /> Orders
          </NavLink>
        </nav>
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.05em" }}>
            v1.0.0 · {new Date().getFullYear()}
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <div className="topbar-title">{info.title}</div>
            {info.sub && <div className="topbar-sub">{info.sub}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <BarChart2 size={16} color="var(--gold)" />
            <span style={{ fontSize: "0.78rem", color: "var(--text-mid)", fontWeight: 500 }}>
              Inventory & Order Management
            </span>
          </div>
        </header>
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "var(--font-body)",
            fontSize: "0.875rem",
            borderRadius: "4px",
            boxShadow: "var(--shadow-md)",
          },
          success: { iconTheme: { primary: "#2d6a4f", secondary: "#fff" } },
          error: { iconTheme: { primary: "#8b1a1a", secondary: "#fff" } },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
