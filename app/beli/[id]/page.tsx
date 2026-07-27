"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import Link from "next/link";
import { Product, StoreConfig } from "@/lib/types";
import { compressImageToDataUrl } from "@/lib/compressImage";

type Step = "form" | "payment" | "done";

export default function BuyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [step, setStep] = useState<Step>("form");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [gameId, setGameId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"qris" | "bank">("qris");
  const [bankAccountId, setBankAccountId] = useState("");
  const [qrisImage, setQrisImage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [waLink, setWaLink] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/public-config").then((r) => r.json()),
    ]).then(([prodData, cfgData]) => {
      const p = (prodData.products || []).find((x: Product) => x.id === id);
      setProduct(p || null);
      setConfig(cfgData.config);
      if (cfgData.config?.banks?.length) setBankAccountId(cfgData.config.banks[0].id);
      setLoading(false);
    });
  }, [id]);

  async function proceedToPayment(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!gameId.trim()) {
      setError("ID Game wajib diisi");
      return;
    }
    if (!product) return;

    if (paymentMethod === "qris") {
      try {
        const total = product.price * quantity;
        const res = await fetch("/api/qris", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: total }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        const img = await QRCode.toDataURL(data.qris, { margin: 1, width: 280 });
        setQrisImage(img);
      } catch (e: any) {
        setError(e.message || "Gagal membuat QRIS. Owner mungkin belum mengatur string QRIS.");
        return;
      }
    }
    setStep("payment");
  }

  async function handleProofUpload(file: File) {
    const dataUrl = await compressImageToDataUrl(file);
    setProofDataUrl(dataUrl);
  }

  async function submitOrder() {
    if (!product) return;
    if (!proofDataUrl) {
      setError("Upload bukti screenshot pembayaran terlebih dahulu.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          gameId,
          itemValue: product.name,
          quantity,
          paymentMethod,
          bankAccountId: paymentMethod === "bank" ? bankAccountId : undefined,
          proofImage: proofDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat pesanan");
      setOrderId(data.order.id);
      setWaLink(data.waLink || "");
      setStep("done");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white/50 text-sm">Memuat...</div>;
  }
  if (!product || !config) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 text-center">
        <div>
          <p className="text-white/60 text-sm mb-3">Produk tidak ditemukan.</p>
          <Link href="/" className="text-accent-400 text-sm">← Kembali ke beranda</Link>
        </div>
      </div>
    );
  }

  const total = product.price * quantity;

  return (
    <div className="min-h-screen px-4 py-6 max-w-lg mx-auto">
      <Link href="/" className="text-xs text-white/40 hover:text-white/70">← Kembali</Link>

      <div className="glass rounded-2xl p-5 mt-3 animate-fadein">
        <div className="flex items-center gap-3 mb-4">
          <div className="text-3xl">{product.icon}</div>
          <div>
            <p className="font-display font-bold">{product.name}</p>
            <p className="text-gold-400 text-sm font-semibold">Rp{product.price.toLocaleString("id-ID")}</p>
          </div>
        </div>

        {step === "form" && (
          <form onSubmit={proceedToPayment} className="space-y-3">
            <div>
              <label className="text-xs text-white/60">ID Game</label>
              <input
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                placeholder="Masukkan ID game kamu"
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
                required
              />
            </div>
            <div>
              <label className="text-xs text-white/60">Jumlah</label>
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
                className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
              />
            </div>
            <div>
              <label className="text-xs text-white/60 mb-1.5 block">Metode Pembayaran</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("qris")}
                  className={`py-2.5 rounded-xl text-sm border transition ${
                    paymentMethod === "qris" ? "border-accent-500 bg-accent-500/10 text-accent-400" : "border-white/10 text-white/60"
                  }`}
                >
                  QRIS
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank")}
                  className={`py-2.5 rounded-xl text-sm border transition ${
                    paymentMethod === "bank" ? "border-accent-500 bg-accent-500/10 text-accent-400" : "border-white/10 text-white/60"
                  }`}
                >
                  Transfer Bank
                </button>
              </div>
            </div>
            {paymentMethod === "bank" && config.banks.length > 0 && (
              <div>
                <label className="text-xs text-white/60">Pilih Rekening Tujuan</label>
                <select
                  value={bankAccountId}
                  onChange={(e) => setBankAccountId(e.target.value)}
                  className="w-full mt-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-accent-500"
                >
                  {config.banks.map((b) => (
                    <option key={b.id} value={b.id} className="bg-base-900">
                      {b.provider} — {b.number} a.n {b.holder}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {paymentMethod === "bank" && config.banks.length === 0 && (
              <p className="text-xs text-red-400">Owner belum mengatur rekening bank/e-wallet.</p>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-sm">
              <span className="text-white/60">Total Bayar</span>
              <span className="font-display font-bold text-gold-400">Rp{total.toLocaleString("id-ID")}</span>
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <button className="w-full bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold py-2.5 rounded-xl text-sm">
              Lanjut ke Pembayaran
            </button>
          </form>
        )}

        {step === "payment" && (
          <div className="space-y-4">
            {paymentMethod === "qris" && qrisImage && (
              <div className="text-center">
                <img src={qrisImage} alt="QRIS" className="mx-auto rounded-xl bg-white p-2" />
                <p className="text-xs text-white/50 mt-2">Scan QRIS di atas menggunakan e-wallet / m-banking apa saja.</p>
              </div>
            )}
            {paymentMethod === "bank" && (
              <div className="glass rounded-xl p-3 text-sm">
                {(() => {
                  const b = config.banks.find((x) => x.id === bankAccountId);
                  if (!b) return <p className="text-white/50">Rekening tidak ditemukan.</p>;
                  return (
                    <>
                      <p className="text-white/60 text-xs mb-1">Transfer ke:</p>
                      <p className="font-semibold">{b.provider}</p>
                      <p className="font-display font-bold text-gold-400 text-lg">{b.number}</p>
                      <p className="text-white/60 text-xs">a.n {b.holder}</p>
                    </>
                  );
                })()}
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-white/60">Total Bayar</span>
              <span className="font-display font-bold text-gold-400">Rp{total.toLocaleString("id-ID")}</span>
            </div>

            <div>
              <label className="text-xs text-white/60 mb-1.5 block">
                Upload Screenshot Bukti Pembayaran
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleProofUpload(e.target.files[0])}
                className="w-full text-xs text-white/60 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-accent-500 file:text-base-950 file:text-xs file:font-semibold"
              />
              {proofDataUrl && (
                <img src={proofDataUrl} alt="preview bukti" className="mt-2 rounded-xl max-h-40 mx-auto" />
              )}
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <button
              onClick={submitOrder}
              disabled={submitting}
              className="w-full bg-accent-500 hover:bg-accent-600 transition text-base-950 font-semibold py-2.5 rounded-xl text-sm disabled:opacity-60"
            >
              {submitting ? "Mengirim..." : "Kirim Bukti & Buat Pesanan"}
            </button>
            <button onClick={() => setStep("form")} className="w-full text-white/40 text-xs py-1">
              ← Ubah pesanan
            </button>
          </div>
        )}

        {step === "done" && (
          <div className="text-center space-y-3 py-2">
            <p className="text-3xl">⏳</p>
            <p className="font-display font-bold">Pesanan Terkirim!</p>
            <p className="text-sm text-white/60">
              ID Pesanan kamu: <span className="text-accent-400 font-semibold">{orderId}</span>
            </p>
            <p className="text-xs text-white/40">
              Status: Menunggu approval owner. Simpan ID pesanan untuk cek status.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href={`/status?id=${orderId}`}
                className="bg-accent-500 text-base-950 font-semibold py-2.5 rounded-xl text-sm"
              >
                Cek Status Pesanan
              </Link>
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  className="border border-white/10 text-white/70 py-2.5 rounded-xl text-sm"
                >
                  Kirim Notifikasi ke WA Owner
                </a>
              )}
              <Link href="/" className="text-white/40 text-xs py-1">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
