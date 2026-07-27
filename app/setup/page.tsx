"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [alreadyActivated, setAlreadyActivated] = useState(false);
  const [firebaseConfigured, setFirebaseConfiguredState] = useState(true);
  const [form, setForm] = useState({
    storeName: "TOKO COIN",
    username: "",
    password: "",
    whatsapp: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/setup")
      .then((r) => r.json())
      .then((d) => {
        setAlreadyActivated(d.activated);
        setFirebaseConfiguredState(d.firebaseConfigured);
        setChecking(false);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, ownerNumber: form.whatsapp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal aktivasi");
      router.push("/owner/dashboard");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/50">
        Memeriksa status aktivasi...
      </div>
    );
  }

  if (!firebaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass rounded-2xl p-6 max-w-md w-full text-center">
          <p className="text-2xl mb-2">⚠️</p>
          <h1 className="font-display font-bold text-lg mb-2">Database belum terhubung</h1>
          <p className="text-sm text-white/60">
            Tambahkan environment variable{" "}
            <code className="text-accent-400">FIREBASE_PROJECT_ID</code>,{" "}
            <code className="text-accent-400">FIREBASE_CLIENT_EMAIL</code>, dan{" "}
            <code className="text-accent-400">FIREBASE_PRIVATE_KEY</code> di pengaturan
            project Vercel kamu (lihat README.md), lalu redeploy.
          </p>
        </div>
      </div>
    );
  }

  if (alreadyActivated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="glass rounded-2xl p-6 max-w-md w-full text-center">
          <p className="text-2xl mb-2">✅</p>
          <h1 className="font-display font-bold text-lg mb-2">Sudah diaktivasi</h1>
          <p className="text-sm text-white/60 mb-4">
            Aplikasi ini sudah pernah diaktivasi sebelumnya oleh owner.
          </p>
          <a href="/login" className="inline-block bg-accent-500 text-base-950 font-semibold px-4 py-2 rounded-xl text-sm">
            Login Owner
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="glass rounded-2xl p-6 max-w-md w-full animate-fadein">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl coin-dot mx-auto mb-3 flex items-center justify-center text-2xl">
            🪙
          </div>
          <h1 className="font-display font-bold text-xl">Aktivasi TOKO COIN</h1>
          <p className="text-sm text-white/50 mt-1">
            Instalasi pertama kali — buat akun owner untuk mengelola toko.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-white/60">Nama Toko</label>
            <input
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
              required
            />
          </div>
          <div>
            <label className="text-xs text-white/60">Username Owner</label>
            <input
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
              required
            />
          </div>
          <div>
            <label className="text-xs text-white/60">Password (min. 6 karakter)</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
              required
              minLength={6}
            />
          </div>
          <div>
            <label className="text-xs text-white/60">No. WhatsApp Owner (mis. 6281234567890)</label>
            <input
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
              placeholder="62..."
              required
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            disabled={loading}
            className="w-full bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold py-2.5 rounded-xl text-sm disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Aktifkan & Masuk sebagai Owner"}
          </button>
        </form>
        <p className="text-[11px] text-white/30 mt-4 text-center">
          Setelah aktivasi selesai, setiap pengunjung lain akan langsung masuk ke beranda publik toko.
        </p>
      </div>
    </div>
  );
}
