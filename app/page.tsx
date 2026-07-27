"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import { Product, StoreConfig } from "@/lib/types";

export default function HomePage() {
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/public-config").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([cfgData, prodData]) => {
      setConfig(cfgData.config);
      setProducts((prodData.products || []).filter((p: Product) => p.active));
      setLoading(false);
    });
  }, []);

  if (loading || !config) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white/50 text-sm">
        Memuat toko...
      </div>
    );
  }

  const ads = config.ads.length ? config.ads : [{ id: "0", text: config.storeName }];
  const marqueeText = ads.map((a) => a.text).join("     ✦     ");

  return (
    <PublicShell storeName={config.storeName} logoUrl={config.logoUrl}>
      {/* Running ads marquee */}
      <div className="glass rounded-xl overflow-hidden mb-4">
        <div className="whitespace-nowrap py-2 px-3 text-xs text-gold-400 flex">
          <span className="animate-marquee inline-block">
            {marqueeText}
            &nbsp;&nbsp;&nbsp;✦&nbsp;&nbsp;&nbsp;
            {marqueeText}
          </span>
        </div>
      </div>

      {/* About */}
      <section className="glass rounded-2xl p-4 mb-4">
        <h2 className="font-display font-bold text-sm mb-1.5 text-accent-400">Tentang Toko</h2>
        <p className="text-sm text-white/70 leading-relaxed">{config.about}</p>
      </section>

      {/* Products */}
      <section className="mb-4">
        <h2 className="font-display font-bold text-sm mb-2.5 px-1">Produk Kami</h2>
        {products.length === 0 ? (
          <div className="glass rounded-2xl p-6 text-center text-sm text-white/40">
            Belum ada produk tersedia saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((p) => (
              <div key={p.id} className="glass rounded-2xl p-3.5 flex flex-col animate-fadein">
                <div className="text-3xl mb-2">{p.icon}</div>
                <p className="font-semibold text-sm leading-tight mb-0.5">{p.name}</p>
                <p className="text-[11px] text-white/40 mb-2 line-clamp-2">{p.description}</p>
                <p className="font-display font-bold text-gold-400 text-sm mb-1">
                  Rp{p.price.toLocaleString("id-ID")}
                </p>
                <p className="text-[11px] text-white/40 mb-3">Stok: {p.stock}</p>
                {p.stock > 0 ? (
                  <Link
                    href={`/beli/${p.id}`}
                    className="mt-auto text-center bg-accent-500 hover:bg-accent-600 transition text-base-950 text-xs font-semibold py-2 rounded-xl"
                  >
                    Beli
                  </Link>
                ) : (
                  <button
                    disabled
                    className="mt-auto text-center bg-white/5 text-white/30 text-xs font-semibold py-2 rounded-xl cursor-not-allowed"
                  >
                    Stok Habis
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      {config.reviews.length > 0 && (
        <section className="mb-4">
          <h2 className="font-display font-bold text-sm mb-2.5 px-1">Ulasan Pelanggan</h2>
          <div className="space-y-2.5">
            {config.reviews.map((r) => (
              <div key={r.id} className="glass rounded-2xl p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-semibold">{r.name}</p>
                  <p className="text-gold-400 text-xs">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</p>
                </div>
                <p className="text-xs text-white/60">{r.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="glass rounded-2xl p-4 mb-4">
        <h2 className="font-display font-bold text-sm mb-2 text-accent-400">Kontak Toko</h2>
        <div className="space-y-1.5 text-sm text-white/70">
          {config.contact.whatsapp && (
            <p>📱 WhatsApp: <a className="text-accent-400" href={`https://wa.me/${config.contact.whatsapp.replace(/[^0-9]/g,"")}`} target="_blank">{config.contact.whatsapp}</a></p>
          )}
          {config.contact.email && <p>✉️ Email: {config.contact.email}</p>}
          {config.contact.instagram && <p>📷 Instagram: {config.contact.instagram}</p>}
        </div>
      </section>
    </PublicShell>
  );
}
