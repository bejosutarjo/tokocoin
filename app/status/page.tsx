"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PublicShell from "@/components/PublicShell";
import { Order, StoreConfig } from "@/lib/types";

const statusMap: Record<string, { label: string; color: string; icon: string }> = {
  menunggu: { label: "Menunggu Konfirmasi", color: "text-gold-400", icon: "⏳" },
  diproses: { label: "Sedang Diproses", color: "text-blue-400", icon: "⚙️" },
  berhasil: { label: "Transaksi Berhasil", color: "text-accent-400", icon: "✅" },
  gagal: { label: "Transaksi Gagal", color: "text-red-400", icon: "❌" },
};

function StatusContent() {
  const params = useSearchParams();
  const [orderId, setOrderId] = useState(params.get("id") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/public-config").then((r) => r.json()).then((d) => setConfig(d.config));
  }, []);

  useEffect(() => {
    if (params.get("id")) checkStatus(params.get("id")!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function checkStatus(id?: string) {
    const targetId = id || orderId;
    if (!targetId.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${targetId.trim()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Pesanan tidak ditemukan");
      setOrder(data.order);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (!config) return null;

  return (
    <PublicShell storeName={config.storeName} logoUrl={config.logoUrl}>
      <div className="glass rounded-2xl p-4 mb-4">
        <h1 className="font-display font-bold text-sm mb-3">Cek Status Pesanan</h1>
        <div className="flex gap-2">
          <input
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Masukkan ID Pesanan (mis. TC1234...)"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
          />
          <button
            onClick={() => checkStatus()}
            className="bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold px-4 rounded-xl text-sm"
          >
            Cek
          </button>
        </div>
      </div>

      {loading && <p className="text-sm text-white/50 text-center">Mencari...</p>}
      {error && <p className="text-sm text-red-400 text-center">{error}</p>}

      {order && (
        <div className="glass rounded-2xl p-4 animate-fadein">
          <div className="text-center mb-4">
            <p className="text-3xl mb-1">{statusMap[order.status].icon}</p>
            <p className={`font-display font-bold ${statusMap[order.status].color}`}>
              {statusMap[order.status].label}
            </p>
            {order.status === "gagal" && order.failReason && (
              <p className="text-xs text-red-400/80 mt-1">Alasan: {order.failReason}</p>
            )}
          </div>
          <div className="space-y-1.5 text-sm border-t border-white/10 pt-3">
            <Row label="ID Pesanan" value={order.id} />
            <Row label="Produk" value={order.productName} />
            <Row label="ID Game" value={order.gameId} />
            <Row label="Jumlah" value={String(order.quantity)} />
            <Row label="Total" value={`Rp${order.totalPrice.toLocaleString("id-ID")}`} />
            <Row label="Metode" value={order.paymentMethod.toUpperCase()} />
            <Row label="Waktu" value={new Date(order.createdAt).toLocaleString("id-ID")} />
          </div>
        </div>
      )}
    </PublicShell>
  );
}

export default function StatusPage() {
  return (
    <Suspense>
      <StatusContent />
    </Suspense>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-white/40">{label}</span>
      <span className="text-white/80 font-medium">{value}</span>
    </div>
  );
}
