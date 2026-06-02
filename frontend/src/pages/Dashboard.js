import React, { useEffect, useState } from "react";
import { getDashboard } from "../services/api";
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle, Clock } from "lucide-react";

const stats = [
  { key: "total_products", label: "Total Products", icon: Package, color: "#1e3a5f", bg: "#dbeafe" },
  { key: "total_customers", label: "Total Customers", icon: Users, color: "#2d6a4f", bg: "#d8f3dc" },
  { key: "total_orders", label: "Total Orders", icon: ShoppingCart, color: "#b8943f", bg: "#f5efe0" },
  { key: "total_revenue", label: "Total Revenue", icon: DollarSign, color: "#5a2d82", bg: "#ede9fe", format: (v) => `₹${Number(v).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` },
  { key: "low_stock_products", label: "Low Stock Items", icon: AlertTriangle, color: "#8b1a1a", bg: "#fde8e8" },
  { key: "pending_orders", label: "Pending Orders", icon: Clock, color: "#7d5a00", bg: "#fff3cd" },
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then((r) => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-wrap"><div className="spinner" /></div>;

  return (
    <div>
      <div className="section-rule">
        <h2 style={{ fontSize: "1rem", fontWeight: 600, fontFamily: "var(--font-display)", color: "var(--navy)" }}>
          Key Metrics
        </h2>
      </div>

      <div className="stats-grid">
        {stats.map(({ key, label, icon: Icon, color, bg, format }) => (
          <div className="stat-card" key={key}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon style={{ color }} />
            </div>
            <div className="stat-info">
              <div className="stat-value">
                {format ? format(data?.[key] ?? 0) : (data?.[key] ?? 0)}
              </div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
        <div className="card">
          <div className="card-header"><h2>System Overview</h2></div>
          <div className="card-body">
            <table style={{ width: "100%", fontSize: "0.875rem" }}>
              <tbody>
                {[
                  ["Products in Catalogue", data?.total_products],
                  ["Registered Customers", data?.total_customers],
                  ["Orders Placed", data?.total_orders],
                  ["Pending Orders", data?.pending_orders],
                  ["Low Stock Alerts", data?.low_stock_products],
                ].map(([label, val]) => (
                  <tr key={label} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "0.65rem 0", color: "var(--text-mid)" }}>{label}</td>
                    <td style={{ padding: "0.65rem 0", textAlign: "right", fontWeight: 600, color: "var(--navy)" }}>{val ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2>Quick Reference</h2></div>
          <div className="card-body" style={{ fontSize: "0.875rem", color: "var(--text-mid)", lineHeight: 1.8 }}>
            <p style={{ marginBottom: "0.75rem" }}>
              <strong style={{ color: "var(--navy)" }}>Product SKUs</strong> must be unique across the catalogue.
            </p>
            <p style={{ marginBottom: "0.75rem" }}>
              <strong style={{ color: "var(--navy)" }}>Customer emails</strong> are used as unique identifiers.
            </p>
            <p style={{ marginBottom: "0.75rem" }}>
              <strong style={{ color: "var(--navy)" }}>Stock validation</strong> is enforced on every order; insufficient stock prevents order creation.
            </p>
            <p>
              <strong style={{ color: "var(--navy)" }}>Cancelling an order</strong> automatically restores product stock.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
