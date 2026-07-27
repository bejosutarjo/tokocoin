"use client";

import { useEffect, useState } from "react";
import { Order, OrderStatus } from "@/lib/types";

const statusStyle: Record<OrderStatus, string> = {
  menunggu: "bg-gold-500/15 text-gold-400",
  diproses: "bg-blue-500/15 text-blue-400",
  berhasil: "bg-accent-500/15 text-accent-400",
  gagal: "bg-red-500/15 text-red-400",
};

const statusLabel: Record<OrderStatus, string> = {
  menunggu: "Menunggu",
  diproses: "Diproses",
  berhasil: "Berhasil",
  gagal: "Gagal",
};

export default function TransactionsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"semua" | OrderStatus>("semua");
  const [viewing, setViewing] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showReject, setShowReject] = useState<Order | null>(null);

  async function load() {
    const res = await fetch("/api/orders");
    const data = await res.json();
    setOrders(data.orders || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function approve(order: Order) {
    await fetch(`/api/orders/${order.id}/approve`, { method: "POST" });
    load();
    setViewing(null);
  }

  async function process(order: Order) {
    await fetch(`/api/orders/${order.id}/process`, { method: "POST" });
    load();
  }

  async function reject() {
    if (!showReject) return;
    await fetch(`/api/orders/${showReject.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectReason || undefined }),
    });
    setShowReject(null);
    setRejectReason("");
    setViewing(null);
    load();
  }

  const filtered = orders.filter((o) => filter === "semua" || o.status === filter);

  return (
    <div className="space-y-4 animate-fadein">
      <h1 className="font-display font-bold text-lg">Riwayat Transaksi</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["semua", "menunggu", "diproses", "berhasil", "gagal"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs border transition ${
              filter === f ? "border-accent-500 text-accent-400 bg-accent-500/10" : "border-white/10 text-white/50"
            }`}
          >
            {f === "semua" ? "Semua" : statusLabel[f]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-white/50 text-sm">Memuat...</p>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-6 text-center text-sm text-white/40">Belum ada transaksi.</div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((o) => (
            <div key={o.id} className="glass rounded-2xl p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{o.productName} · {o.gameId}</p>
                  <p className="text-[11px] text-white/40">{o.id}</p>
                  <p className="text-[11px] text-white/40">{new Date(o.createdAt).toLocaleString("id-ID")}</p>
                </div>
                <span className={`shrink-0 text-[10px] px-2 py-1 rounded-full ${statusStyle[o.status]}`}>
                  {statusLabel[o.status]}
                </span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <p className="text-gold-400 font-semibold text-sm">Rp{o.totalPrice.toLocaleString("id-ID")}</p>
                <button onClick={() => setViewing(o)} className="text-xs text-accent-400 border border-accent-500/30 px-2.5 py-1 rounded-lg">
                  Detail
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-end md:items-center justify-center">
          <div className="glass-strong rounded-t-2xl md:rounded-2xl p-5 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="font-display font-bold mb-3">Detail Transaksi</h2>
            <div className="space-y-1.5 text-sm mb-3">
              <p><span className="text-white/40">ID:</span> {viewing.id}</p>
              <p><span className="text-white/40">Produk:</span> {viewing.productName}</p>
              <p><span className="text-white/40">ID Game:</span> {viewing.gameId}</p>
              <p><span className="text-white/40">Jumlah:</span> {viewing.quantity}</p>
              <p><span className="text-white/40">Total:</span> Rp{viewing.totalPrice.toLocaleString("id-ID")}</p>
              <p><span className="text-white/40">Metode:</span> {viewing.paymentMethod.toUpperCase()}</p>
              <p><span className="text-white/40">Status:</span> {statusLabel[viewing.status]}</p>
              {viewing.failReason && <p><span className="text-white/40">Alasan gagal:</span> {viewing.failReason}</p>}
            </div>
            {viewing.proofImage && (
              <div className="mb-3">
                <p className="text-xs text-white/40 mb-1">Bukti Pembayaran:</p>
                <img src={viewing.proofImage} alt="bukti" className="rounded-xl w-full" />
              </div>
            )}
            <div className="flex flex-col gap-2">
              {viewing.status === "menunggu" && (
                <button onClick={() => process(viewing)} className="border border-blue-500/30 text-blue-400 py-2.5 rounded-xl text-sm">
                  Tandai Sedang Diproses
                </button>
              )}
              {(viewing.status === "menunggu" || viewing.status === "diproses") && (
                <>
                  <button onClick={() => approve(viewing)} className="bg-accent-500 text-base-950 font-semibold py-2.5 rounded-xl text-sm">
                    ✅ Approve — Transaksi Berhasil
                  </button>
                  <button onClick={() => setShowReject(viewing)} className="border border-red-500/30 text-red-400 py-2.5 rounded-xl text-sm">
                    ❌ Tolak Transaksi
                  </button>
                </>
              )}
              <button onClick={() => setViewing(null)} className="text-white/40 text-xs py-1">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {showReject && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="glass-strong rounded-2xl p-5 w-full max-w-sm">
            <h2 className="font-display font-bold mb-2">Alasan Penolakan</h2>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: bukti transfer tidak sesuai nominal"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500 mb-3"
              rows={3}
            />
            <div className="flex gap-2">
              <button onClick={() => setShowReject(null)} className="flex-1 border border-white/10 text-white/60 py-2.5 rounded-xl text-sm">
                Batal
              </button>
              <button onClick={reject} className="flex-1 bg-red-500 text-white font-semibold py-2.5 rounded-xl text-sm">
                Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
