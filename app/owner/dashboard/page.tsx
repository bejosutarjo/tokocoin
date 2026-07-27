"use client";

import { useEffect, useMemo, useState } from "react";
import { Order, Product } from "@/lib/types";

function inRange(ts: number, days: number) {
  const now = Date.now();
  return ts >= now - days * 86400000;
}

function isToday(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

function isThisMonth(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function isThisYear(ts: number) {
  return new Date(ts).getFullYear() === new Date().getFullYear();
}

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([o, p]) => {
      setOrders(o.orders || []);
      setProducts(p.products || []);
      setLoading(false);
    });
  }, []);

  const stats = useMemo(() => {
    const success = orders.filter((o) => o.status === "berhasil");
    const costOf = (o: Order) => {
      const prod = products.find((p) => p.id === o.productId);
      return (prod?.costPrice || 0) * o.quantity;
    };
    const calc = (filterFn: (ts: number) => boolean) => {
      const subset = success.filter((o) => filterFn(o.updatedAt));
      const gross = subset.reduce((s, o) => s + o.totalPrice, 0);
      const net = subset.reduce((s, o) => s + (o.totalPrice - costOf(o)), 0);
      return { gross, net, count: subset.length };
    };
    return {
      harian: calc((ts) => isToday(ts)),
      mingguan: calc((ts) => inRange(ts, 7)),
      bulanan: calc((ts) => isThisMonth(ts)),
      tahunan: calc((ts) => isThisYear(ts)),
      pending: orders.filter((o) => o.status === "menunggu").length,
      processing: orders.filter((o) => o.status === "diproses").length,
      failed: orders.filter((o) => o.status === "gagal").length,
    };
  }, [orders, products]);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; revenue: number }> = {};
    orders
      .filter((o) => o.status === "berhasil")
      .forEach((o) => {
        if (!map[o.productId]) map[o.productId] = { name: o.productName, qty: 0, revenue: 0 };
        map[o.productId].qty += o.quantity;
        map[o.productId].revenue += o.totalPrice;
      });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  if (loading) return <p className="text-white/50 text-sm">Memuat dashboard...</p>;

  const cards = [
    { label: "Hari Ini", data: stats.harian },
    { label: "Minggu Ini", data: stats.mingguan },
    { label: "Bulan Ini", data: stats.bulanan },
    { label: "Tahun Ini", data: stats.tahunan },
  ];

  return (
    <div className="space-y-5 animate-fadein">
      <h1 className="font-display font-bold text-lg">Dashboard Owner</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="glass rounded-2xl p-4">
            <p className="text-xs text-white/50 mb-2">{c.label}</p>
            <p className="text-[11px] text-white/40">Omset Kotor</p>
            <p className="font-display font-bold text-gold-400 text-sm mb-1">
              Rp{c.data.gross.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-white/40">Omset Bersih</p>
            <p className="font-display font-bold text-accent-400 text-sm">
              Rp{c.data.net.toLocaleString("id-ID")}
            </p>
            <p className="text-[11px] text-white/30 mt-1">{c.data.count} transaksi</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-gold-400">{stats.pending}</p>
          <p className="text-[11px] text-white/40">Menunggu</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-blue-400">{stats.processing}</p>
          <p className="text-[11px] text-white/40">Diproses</p>
        </div>
        <div className="glass rounded-2xl p-3 text-center">
          <p className="text-lg font-bold text-red-400">{stats.failed}</p>
          <p className="text-[11px] text-white/40">Gagal</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-4">
        <h2 className="font-display font-bold text-sm mb-3">Produk Terlaris</h2>
        {topProducts.length === 0 ? (
          <p className="text-xs text-white/40">Belum ada transaksi berhasil.</p>
        ) : (
          <div className="space-y-2">
            {topProducts.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-white/70">{p.name}</span>
                <span className="text-white/40 text-xs">{p.qty}x</span>
                <span className="text-gold-400 font-semibold">Rp{p.revenue.toLocaleString("id-ID")}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="glass rounded-2xl p-4">
        <h2 className="font-display font-bold text-sm mb-3">Stok Produk</h2>
        <div className="space-y-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between text-sm">
              <span className="text-white/70">{p.icon} {p.name}</span>
              <span className={p.stock === 0 ? "text-red-400" : "text-accent-400"}>{p.stock} unit</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
