import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Plus, X, Trash2, ShoppingCart, Eye, ChevronDown } from "lucide-react";
import { getOrders, createOrder, updateOrder, deleteOrder, getCustomers, getProducts } from "../services/api";

const STATUS_BADGE = {
  pending: "badge-warning",
  confirmed: "badge-info",
  shipped: "badge-neutral",
  delivered: "badge-success",
  cancelled: "badge-danger",
};

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

function OrderDetail({ order, onClose, onUpdated }) {
  const [updating, setUpdating] = useState(false);

  const changeStatus = async (status) => {
    setUpdating(true);
    try {
      await updateOrder(order.id, { status });
      toast.success(`Order marked as ${status}`);
      onUpdated();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Update failed");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h3>Order #{order.id}</h3>
          <button className="modal-close btn-icon btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem" }}>
            <div>
              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-light)", fontWeight: 600, marginBottom: 4 }}>Customer</div>
              <div style={{ fontWeight: 500 }}>{order.customer?.name}</div>
              <div style={{ fontSize: "0.825rem", color: "var(--text-mid)" }}>{order.customer?.email}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-light)", fontWeight: 600, marginBottom: 4 }}>Order Date</div>
              <div>{new Date(order.created_at).toLocaleString("en-IN")}</div>
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-light)", fontWeight: 600, marginBottom: 4 }}>Status</div>
              <span className={`badge ${STATUS_BADGE[order.status]}`}>{order.status}</span>
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-light)", fontWeight: 600, marginBottom: 4 }}>Total Amount</div>
              <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--navy)" }}>
                ₹{Number(order.total_amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {order.notes && (
            <div style={{ background: "var(--off-white)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "0.75rem 1rem", marginBottom: "1.25rem", fontSize: "0.875rem", color: "var(--text-mid)" }}>
              <strong>Notes:</strong> {order.notes}
            </div>
          )}

          <div className="divider" />
          <h4 style={{ fontSize: "0.875rem", fontFamily: "var(--font-body)", fontWeight: 600, marginBottom: "0.75rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-mid)" }}>Order Items</h4>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th style={{ textAlign: "right" }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 500 }}>{item.product?.name}</td>
                  <td className="td-mono">{item.product?.sku}</td>
                  <td>₹{Number(item.unit_price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  <td>{item.quantity}</td>
                  <td style={{ textAlign: "right", fontWeight: 600 }}>₹{Number(item.unit_price * item.quantity).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="divider" />
          <div style={{ fontSize: "0.825rem", color: "var(--text-mid)", marginBottom: "1rem" }}>Update order status:</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {STATUSES.filter((s) => s !== order.status).map((s) => (
              <button key={s} className="btn btn-outline btn-sm" disabled={updating} onClick={() => changeStatus(s)}
                style={{ textTransform: "capitalize" }}>
                Mark {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateOrderModal({ onClose, onSave }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ customer_id: "", notes: "", items: [] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCustomers().then((r) => setCustomers(r.data));
    getProducts().then((r) => setProducts(r.data));
  }, []);

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { product_id: "", quantity: 1 }] }));
  const removeItem = (i) => setForm((f) => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  const updateItem = (i, field, value) =>
    setForm((f) => ({ ...f, items: f.items.map((it, idx) => idx === i ? { ...it, [field]: value } : it) }));

  const calcTotal = () =>
    form.items.reduce((sum, item) => {
      const p = products.find((p) => p.id === parseInt(item.product_id));
      return sum + (p ? p.price * (parseInt(item.quantity) || 0) : 0);
    }, 0);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.items.length) { toast.error("Add at least one product"); return; }
    setSaving(true);
    try {
      const payload = {
        customer_id: parseInt(form.customer_id),
        notes: form.notes,
        items: form.items.map((it) => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })),
      };
      await createOrder(payload);
      toast.success("Order created successfully");
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create order");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h3>New Order</h3>
          <button className="modal-close btn-icon btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={submit}>
            <div className="form-grid" style={{ marginBottom: "1.25rem" }}>
              <div className="form-group">
                <label>Customer *</label>
                <select value={form.customer_id} onChange={(e) => setForm((f) => ({ ...f, customer_id: e.target.value }))} required>
                  <option value="">Select customer…</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Optional order notes" />
              </div>
            </div>

            <div style={{ marginBottom: "0.75rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-mid)", fontWeight: 600 }}>Order Items</div>
              <button type="button" className="btn btn-outline btn-sm" onClick={addItem}><Plus size={13} /> Add Item</button>
            </div>

            {form.items.length === 0 && (
              <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--text-light)", fontSize: "0.875rem", background: "var(--off-white)", borderRadius: "var(--radius)", border: "1px dashed var(--border-dark)" }}>
                Click "Add Item" to add products to this order.
              </div>
            )}

            {form.items.map((item, i) => {
              const prod = products.find((p) => p.id === parseInt(item.product_id));
              return (
                <div className="order-item-row" key={i}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <select value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)} required>
                      <option value="">Select product…</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stock_quantity === 0}>
                          {p.name} (SKU: {p.sku}) — Stock: {p.stock_quantity}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input type="number" min="1" max={prod?.stock_quantity || 9999} value={item.quantity}
                    onChange={(e) => updateItem(i, "quantity", e.target.value)}
                    style={{ width: 80, textAlign: "center" }} required />
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--navy)", whiteSpace: "nowrap", minWidth: 80 }}>
                      {prod ? `₹${(prod.price * (parseInt(item.quantity) || 0)).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "—"}
                    </span>
                    <button type="button" className="btn btn-danger btn-icon" onClick={() => removeItem(i)}><Trash2 size={13} /></button>
                  </div>
                </div>
              );
            })}

            {form.items.length > 0 && (
              <div style={{ textAlign: "right", padding: "0.75rem 0", borderTop: "2px solid var(--border-dark)", marginTop: "0.5rem" }}>
                <span style={{ fontSize: "0.825rem", color: "var(--text-mid)", marginRight: "1rem" }}>Order Total</span>
                <span style={{ fontFamily: "var(--font-display)", fontSize: "1.25rem", fontWeight: 700, color: "var(--navy)" }}>
                  ₹{calcTotal().toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Placing Order…" : "Place Order"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [modal, setModal] = useState(null); // 'create' | order object
  const [detailOrder, setDetailOrder] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getOrders(statusFilter)
      .then((r) => setOrders(r.data))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (o) => {
    if (!window.confirm(`Delete Order #${o.id}?`)) return;
    try {
      await deleteOrder(o.id);
      toast.success("Order deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Delete failed");
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: "auto", padding: "0.5rem 0.875rem" }}>
              <option value="">All Statuses</option>
              {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
                <option key={s} value={s} style={{ textTransform: "capitalize" }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={() => setModal("create")}>
            <Plus size={15} /> New Order
          </button>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <ShoppingCart size={40} />
              <p>No orders found.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600, color: "var(--navy)" }}>#{o.id}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{o.customer?.name || `Customer #${o.customer_id}`}</div>
                      <div className="td-muted" style={{ fontSize: "0.78rem" }}>{o.customer?.email}</div>
                    </td>
                    <td className="td-muted">{o.items?.length} item{o.items?.length !== 1 ? "s" : ""}</td>
                    <td style={{ fontWeight: 600 }}>₹{Number(o.total_amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status}</span></td>
                    <td className="td-muted">{new Date(o.created_at).toLocaleDateString("en-IN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button className="btn btn-outline btn-sm btn-icon" title="View Details" onClick={() => setDetailOrder(o)}><Eye size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(o)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal === "create" && (
        <CreateOrderModal onClose={() => setModal(null)} onSave={() => { setModal(null); load(); }} />
      )}

      {detailOrder && (
        <OrderDetail
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
          onUpdated={() => {
            load();
            // Refresh detail
            getOrders().then((r) => {
              const updated = r.data.find((o) => o.id === detailOrder.id);
              if (updated) setDetailOrder(updated);
              else setDetailOrder(null);
            });
          }}
        />
      )}
    </div>
  );
}
