"use client";

import { useEffect, useState } from "react";
import { Product } from "@/lib/types";

const emptyForm = {
  name: "",
  icon: "🪙",
  price: 0,
  stock: 0,
  costPrice: 0,
  description: "",
  category: "Umum",
  active: true,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data.products || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setForm({ ...p });
    setEditingId(p.id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan produk");
      setShowForm(false);
      load();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus produk ini?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-4 animate-fadein">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-lg">Produk</h1>
        <button
          onClick={openAdd}
          className="bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold px-3 py-2 rounded-xl text-sm"
        >
          + Tambah Produk
        </button>
      </div>

      {loading ? (
        <p className="text-white/50 text-sm">Memuat...</p>
      ) : products.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-white/40">
          Belum ada produk. Tambahkan produk pertamamu.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {products.map((p) => (
            <div key={p.id} className="glass rounded-2xl p-4 flex gap-3">
              <div className="text-3xl">{p.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm truncate">{p.name}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.active ? "bg-accent-500/15 text-accent-400" : "bg-white/5 text-white/30"}`}>
                    {p.active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="text-xs text-white/40 mb-1 line-clamp-1">{p.description}</p>
                <p className="text-gold-400 font-semibold text-sm">Rp{p.price.toLocaleString("id-ID")}</p>
                <p className="text-[11px] text-white/40">Stok: {p.stock} · Modal: Rp{p.costPrice.toLocaleString("id-ID")}</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => openEdit(p)} className="text-xs text-accent-400 border border-accent-500/30 px-2.5 py-1 rounded-lg">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="text-xs text-red-400 border border-red-500/30 px-2.5 py-1 rounded-lg">
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="glass-strong rounded-t-2xl md:rounded-2xl p-5 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="font-display font-bold mb-3">{editingId ? "Edit Produk" : "Tambah Produk"}</h2>
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <Field label="Icon/Emoji">
                <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="input" />
              </Field>
              <Field label="Nama Produk">
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" required />
              </Field>
              <Field label="Deskripsi">
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Harga Jual (Rp)">
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input" required />
                </Field>
                <Field label="Modal (Rp)">
                  <input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })} className="input" />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Stok">
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="input" required />
                </Field>
                <Field label="Kategori">
                  <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input" />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-white/70">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
                Tampilkan di beranda publik
              </label>

              {error && <p className="text-red-400 text-xs">{error}</p>}

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-white/10 text-white/60 py-2.5 rounded-xl text-sm">
                  Batal
                </button>
                <button className="flex-1 bg-accent-500 text-base-950 font-semibold py-2.5 rounded-xl text-sm">
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx global>{`
        .input {
          width: 100%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 0.75rem;
          padding: 0.6rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }
        .input:focus { border-color: #22C08E; }
      `}</style>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-white/60 block mb-1">{label}</label>
      {children}
    </div>
  );
}
