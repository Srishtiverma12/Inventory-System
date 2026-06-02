import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Plus, Search, Edit2, Trash2, X, AlertTriangle, Package } from "lucide-react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../services/api";

const EMPTY_FORM = { name: "", sku: "", description: "", price: "", stock_quantity: "", category: "" };

function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product ? {
    name: product.name, sku: product.sku,
    description: product.description || "", price: product.price,
    stock_quantity: product.stock_quantity, category: product.category || "",
  } : EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), stock_quantity: parseInt(form.stock_quantity) };
      if (product) {
        const { sku, ...rest } = payload;
        await updateProduct(product.id, rest);
        toast.success("Product updated successfully");
      } else {
        await createProduct(payload);
        toast.success("Product created successfully");
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.detail || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{product ? "Edit Product" : "New Product"}</h3>
          <button className="modal-close btn-icon btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Product Name *</label>
                <input name="name" value={form.name} onChange={handle} required placeholder="e.g. Wireless Keyboard" />
              </div>
              <div className="form-group">
                <label>SKU *</label>
                <input name="sku" value={form.sku} onChange={handle} required placeholder="e.g. KBD-001" disabled={!!product} />
              </div>
              <div className="form-group">
                <label>Price (₹) *</label>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handle} required placeholder="0.00" />
              </div>
              <div className="form-group">
                <label>Stock Quantity *</label>
                <input name="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={handle} required placeholder="0" />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input name="category" value={form.category} onChange={handle} placeholder="e.g. Electronics" />
              </div>
              <div className="form-group full">
                <label>Description</label>
                <textarea name="description" value={form.description} onChange={handle} placeholder="Product description..." />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : product ? "Update Product" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | 'create' | product

  const load = useCallback(() => {
    setLoading(true);
    getProducts(search)
      .then((r) => setProducts(r.data))
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This action cannot be undone.`)) return;
    try {
      await deleteProduct(p.id);
      toast.success("Product deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Delete failed");
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="search-bar">
            <Search />
            <input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setModal("create")}>
            <Plus size={15} /> Add Product
          </button>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <Package size={40} />
              <p>No products found. Add your first product to get started.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Added</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{p.name}</div>
                      {p.description && <div className="td-muted" style={{ fontSize: "0.78rem", marginTop: 2 }}>{p.description.substring(0, 60)}{p.description.length > 60 ? "…" : ""}</div>}
                    </td>
                    <td><span className="td-mono">{p.sku}</span></td>
                    <td><span className="td-muted">{p.category || "—"}</span></td>
                    <td style={{ fontWeight: 600 }}>₹{Number(p.price).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                    <td>
                      <span className={`badge ${p.stock_quantity <= 0 ? "badge-danger" : p.stock_quantity <= 10 ? "badge-warning" : "badge-success"}`}>
                        {p.stock_quantity <= 0 && <AlertTriangle size={10} style={{ marginRight: 3 }} />}
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td className="td-muted">{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button className="btn btn-outline btn-sm btn-icon" title="Edit" onClick={() => setModal(p)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(p)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <ProductModal
          product={modal === "create" ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
