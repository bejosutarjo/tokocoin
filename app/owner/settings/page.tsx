"use client";

import { useEffect, useState } from "react";
import { StoreConfig, BankAccount, AdItem } from "@/lib/types";
import { nanoid } from "nanoid";

const tabs = ["Toko", "Pembayaran", "Promo & Ulasan", "Notifikasi WA", "Akun"] as const;

export default function SettingsPage() {
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Toko");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [accForm, setAccForm] = useState({ currentPassword: "", newUsername: "", newPassword: "" });

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then((d) => setConfig(d.config));
  }, []);

  async function save(partial?: Partial<StoreConfig>) {
    if (!config) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: partial ? { ...config, ...partial } : config }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setConfig(data.config);
      setMessage("Tersimpan!");
      setTimeout(() => setMessage(""), 2000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveAccount(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountChange: accForm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengubah akun");
      setMessage("Akun berhasil diperbarui!");
      setAccForm({ currentPassword: "", newUsername: "", newPassword: "" });
    } catch (e: any) {
      setError(e.message);
    }
  }

  function handleLogoUpload(file: File) {
    const reader = new FileReader();
    reader.onload = () => setConfig({ ...config!, logoUrl: reader.result as string });
    reader.readAsDataURL(file);
  }

  if (!config) return <p className="text-white/50 text-sm">Memuat pengaturan...</p>;

  return (
    <div className="space-y-4 animate-fadein pb-10">
      <h1 className="font-display font-bold text-lg">Pengaturan</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs border transition ${
              tab === t ? "border-accent-500 text-accent-400 bg-accent-500/10" : "border-white/10 text-white/50"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {message && <p className="text-accent-400 text-xs">{message}</p>}
      {error && <p className="text-red-400 text-xs">{error}</p>}

      {tab === "Toko" && (
        <div className="glass rounded-2xl p-4 space-y-3">
          <Field label="Nama Toko">
            <input className="input" value={config.storeName} onChange={(e) => setConfig({ ...config, storeName: e.target.value })} />
          </Field>
          <Field label="Logo Toko">
            <div className="flex items-center gap-3">
              {config.logoUrl && <img src={config.logoUrl} className="w-12 h-12 rounded-xl object-cover" />}
              <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])} className="text-xs text-white/60" />
            </div>
          </Field>
          <Field label="Tentang Toko">
            <textarea className="input" rows={3} value={config.about} onChange={(e) => setConfig({ ...config, about: e.target.value })} />
          </Field>
          <Field label="No. WhatsApp Kontak">
            <input className="input" value={config.contact.whatsapp} onChange={(e) => setConfig({ ...config, contact: { ...config.contact, whatsapp: e.target.value } })} />
          </Field>
          <Field label="Email">
            <input className="input" value={config.contact.email} onChange={(e) => setConfig({ ...config, contact: { ...config.contact, email: e.target.value } })} />
          </Field>
          <Field label="Instagram">
            <input className="input" value={config.contact.instagram} onChange={(e) => setConfig({ ...config, contact: { ...config.contact, instagram: e.target.value } })} />
          </Field>
          <button onClick={() => save()} disabled={saving} className="btn-primary">
            {saving ? "Menyimpan..." : "Simpan Pengaturan Toko"}
          </button>
        </div>
      )}

      {tab === "Pembayaran" && (
        <div className="space-y-3">
          <div className="glass rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm text-accent-400">String QRIS Statis</h2>
            <p className="text-[11px] text-white/40">
              Tempel string QRIS statis milikmu dari dashboard PJSP/provider QRIS (biasanya diawali "00020101..."). Sistem akan otomatis mengubahnya jadi QRIS dinamis sesuai nominal transaksi.
            </p>
            <textarea
              className="input font-mono text-xs"
              rows={4}
              value={config.qrisString}
              onChange={(e) => setConfig({ ...config, qrisString: e.target.value })}
              placeholder="00020101021126..."
            />
            <button onClick={() => save()} disabled={saving} className="btn-primary">
              Simpan String QRIS
            </button>
          </div>

          <div className="glass rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm text-accent-400">Rekening Bank / E-Wallet</h2>
            {config.banks.map((b) => (
              <BankRow
                key={b.id}
                bank={b}
                onChange={(updated) => setConfig({ ...config, banks: config.banks.map((x) => (x.id === b.id ? updated : x)) })}
                onRemove={() => setConfig({ ...config, banks: config.banks.filter((x) => x.id !== b.id) })}
              />
            ))}
            <button
              onClick={() =>
                setConfig({
                  ...config,
                  banks: [...config.banks, { id: nanoid(6), type: "ewallet", provider: "", number: "", holder: "" }],
                })
              }
              className="text-xs text-accent-400 border border-accent-500/30 px-3 py-1.5 rounded-lg"
            >
              + Tambah Rekening
            </button>
            <button onClick={() => save()} disabled={saving} className="btn-primary">
              Simpan Rekening
            </button>
          </div>
        </div>
      )}

      {tab === "Promo & Ulasan" && (
        <div className="space-y-3">
          <div className="glass rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm text-accent-400">Iklan Berjalan (Marquee)</h2>
            {config.ads.map((a) => (
              <div key={a.id} className="flex gap-2">
                <input
                  className="input"
                  value={a.text}
                  onChange={(e) =>
                    setConfig({ ...config, ads: config.ads.map((x) => (x.id === a.id ? { ...x, text: e.target.value } : x)) })
                  }
                />
                <button onClick={() => setConfig({ ...config, ads: config.ads.filter((x) => x.id !== a.id) })} className="text-red-400 text-xs px-2">
                  ✕
                </button>
              </div>
            ))}
            <button
              onClick={() => setConfig({ ...config, ads: [...config.ads, { id: nanoid(6), text: "" }] })}
              className="text-xs text-accent-400 border border-accent-500/30 px-3 py-1.5 rounded-lg"
            >
              + Tambah Iklan
            </button>
            <button onClick={() => save()} disabled={saving} className="btn-primary">
              Simpan Iklan
            </button>
          </div>

          <div className="glass rounded-2xl p-4 space-y-3">
            <h2 className="font-semibold text-sm text-accent-400">Ulasan Pelanggan</h2>
            {config.reviews.map((r) => (
              <div key={r.id} className="border border-white/10 rounded-xl p-2.5 space-y-1.5">
                <input
                  className="input"
                  placeholder="Nama"
                  value={r.name}
                  onChange={(e) => setConfig({ ...config, reviews: config.reviews.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)) })}
                />
                <input
                  className="input"
                  placeholder="Ulasan"
                  value={r.text}
                  onChange={(e) => setConfig({ ...config, reviews: config.reviews.map((x) => (x.id === r.id ? { ...x, text: e.target.value } : x)) })}
                />
                <div className="flex items-center justify-between">
                  <select
                    className="input w-24"
                    value={r.rating}
                    onChange={(e) => setConfig({ ...config, reviews: config.reviews.map((x) => (x.id === r.id ? { ...x, rating: Number(e.target.value) } : x)) })}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n} className="bg-base-900">{n} ★</option>
                    ))}
                  </select>
                  <button onClick={() => setConfig({ ...config, reviews: config.reviews.filter((x) => x.id !== r.id) })} className="text-red-400 text-xs px-2">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => setConfig({ ...config, reviews: [...config.reviews, { id: nanoid(6), name: "", rating: 5, text: "" }] })}
              className="text-xs text-accent-400 border border-accent-500/30 px-3 py-1.5 rounded-lg"
            >
              + Tambah Ulasan
            </button>
            <button onClick={() => save()} disabled={saving} className="btn-primary">
              Simpan Ulasan
            </button>
          </div>
        </div>
      )}

      {tab === "Notifikasi WA" && (
        <div className="glass rounded-2xl p-4 space-y-3">
          <p className="text-[11px] text-white/40">
            Notifikasi pesanan baru akan dikirim ke WhatsApp owner. Gunakan gateway Fonnte (opsional) untuk pengiriman otomatis, atau biarkan kosong untuk memakai tautan wa.me manual.
          </p>
          <Field label="Nomor WhatsApp Owner">
            <input className="input" value={config.waGateway.ownerNumber} onChange={(e) => setConfig({ ...config, waGateway: { ...config.waGateway, ownerNumber: e.target.value } })} placeholder="62..." />
          </Field>
          <Field label="Provider Gateway">
            <select
              className="input"
              value={config.waGateway.provider}
              onChange={(e) => setConfig({ ...config, waGateway: { ...config.waGateway, provider: e.target.value as any } })}
            >
              <option value="none" className="bg-base-900">Tanpa gateway (link wa.me manual)</option>
              <option value="fonnte" className="bg-base-900">Fonnte</option>
            </select>
          </Field>
          {config.waGateway.provider === "fonnte" && (
            <Field label="Token Fonnte">
              <input className="input" value={config.waGateway.token} onChange={(e) => setConfig({ ...config, waGateway: { ...config.waGateway, token: e.target.value } })} />
            </Field>
          )}
          <button onClick={() => save()} disabled={saving} className="btn-primary">
            Simpan Notifikasi
          </button>
        </div>
      )}

      {tab === "Akun" && (
        <form onSubmit={saveAccount} className="glass rounded-2xl p-4 space-y-3">
          <h2 className="font-semibold text-sm text-accent-400">Ubah Akun Owner</h2>
          <Field label="Password Saat Ini">
            <input type="password" required className="input" value={accForm.currentPassword} onChange={(e) => setAccForm({ ...accForm, currentPassword: e.target.value })} />
          </Field>
          <Field label="Username Baru (opsional)">
            <input className="input" value={accForm.newUsername} onChange={(e) => setAccForm({ ...accForm, newUsername: e.target.value })} />
          </Field>
          <Field label="Password Baru (opsional, min. 6 karakter)">
            <input type="password" className="input" value={accForm.newPassword} onChange={(e) => setAccForm({ ...accForm, newPassword: e.target.value })} minLength={6} />
          </Field>
          <button className="btn-primary">Simpan Akun</button>
        </form>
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
          color: inherit;
        }
        .input:focus { border-color: #22C08E; }
        .btn-primary {
          width: 100%;
          background: #22C08E;
          color: #050914;
          font-weight: 600;
          padding: 0.6rem 0;
          border-radius: 0.75rem;
          font-size: 0.875rem;
        }
        .btn-primary:disabled { opacity: 0.6; }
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

function BankRow({
  bank,
  onChange,
  onRemove,
}: {
  bank: BankAccount;
  onChange: (b: BankAccount) => void;
  onRemove: () => void;
}) {
  return (
    <div className="border border-white/10 rounded-xl p-2.5 space-y-1.5">
      <div className="grid grid-cols-2 gap-2">
        <select className="input" value={bank.type} onChange={(e) => onChange({ ...bank, type: e.target.value as any })}>
          <option value="bank" className="bg-base-900">Bank</option>
          <option value="ewallet" className="bg-base-900">E-Wallet</option>
        </select>
        <input className="input" placeholder="Provider (BCA/DANA/OVO)" value={bank.provider} onChange={(e) => onChange({ ...bank, provider: e.target.value })} />
      </div>
      <input className="input" placeholder="Nomor rekening/e-wallet" value={bank.number} onChange={(e) => onChange({ ...bank, number: e.target.value })} />
      <div className="flex gap-2">
        <input className="input" placeholder="Atas nama" value={bank.holder} onChange={(e) => onChange({ ...bank, holder: e.target.value })} />
        <button onClick={onRemove} className="text-red-400 text-xs px-2 shrink-0">Hapus</button>
      </div>
    </div>
  );
}
