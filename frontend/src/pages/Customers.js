import React, { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { Plus, Search, Edit2, Trash2, X, Users } from "lucide-react";
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from "../services/api";

const EMPTY = { name: "", email: "", phone: "", address: "" };

function CustomerModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState(customer ? {
    name: customer.name, email: customer.email,
    phone: customer.phone || "", address: customer.address || "",
  } : EMPTY);
  const [saving, setSaving] = useState(false);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (customer) {
        await updateCustomer(customer.id, form);
        toast.success("Customer updated successfully");
      } else {
        await createCustomer(form);
        toast.success("Customer created successfully");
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
          <h3>{customer ? "Edit Customer" : "New Customer"}</h3>
          <button className="modal-close btn-icon btn" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <form onSubmit={submit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input name="name" value={form.name} onChange={handle} required placeholder="e.g. Rajesh Sharma" />
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input name="email" type="email" value={form.email} onChange={handle} required placeholder="e.g. rajesh@example.com" />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input name="phone" value={form.phone} onChange={handle} placeholder="e.g. +91 9876543210" />
              </div>
              <div className="form-group full">
                <label>Address</label>
                <textarea name="address" value={form.address} onChange={handle} placeholder="Street, City, State, PIN" />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving…" : customer ? "Update Customer" : "Create Customer"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    getCustomers(search)
      .then((r) => setCustomers(r.data))
      .catch(() => toast.error("Failed to load customers"))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete customer "${c.name}"?`)) return;
    try {
      await deleteCustomer(c.id);
      toast.success("Customer deleted");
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
            <input placeholder="Search customers…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setModal("create")}>
            <Plus size={15} /> Add Customer
          </button>
        </div>

        <div className="table-wrapper">
          {loading ? (
            <div className="spinner-wrap"><div className="spinner" /></div>
          ) : customers.length === 0 ? (
            <div className="empty-state">
              <Users size={40} />
              <p>No customers found. Add your first customer to get started.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Registered</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="td-muted">{c.id}</td>
                    <td style={{ fontWeight: 500 }}>{c.name}</td>
                    <td className="td-muted">{c.email}</td>
                    <td className="td-muted">{c.phone || "—"}</td>
                    <td className="td-muted" style={{ maxWidth: 200 }}>
                      {c.address ? (c.address.length > 40 ? c.address.substring(0, 40) + "…" : c.address) : "—"}
                    </td>
                    <td className="td-muted">{new Date(c.created_at).toLocaleDateString("en-IN")}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button className="btn btn-outline btn-sm btn-icon" title="Edit" onClick={() => setModal(c)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(c)}><Trash2 size={13} /></button>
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
        <CustomerModal
          customer={modal === "create" ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
