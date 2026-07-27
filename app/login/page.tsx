"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal login");
      router.push("/owner/dashboard");
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass rounded-2xl p-6 max-w-sm w-full animate-fadein">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl coin-dot mx-auto mb-3 flex items-center justify-center text-2xl">
            🪙
          </div>
          <h1 className="font-display font-bold text-xl">Login Owner</h1>
          <p className="text-sm text-white/50 mt-1">Masuk ke panel pengelolaan toko</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
            required
          />
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            disabled={loading}
            className="w-full bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold py-2.5 rounded-xl text-sm disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
        <Link href="/" className="block text-center text-xs text-white/40 mt-4 hover:text-white/70">
          ← Kembali ke beranda toko
        </Link>
      </div>
    </div>
  );
}
