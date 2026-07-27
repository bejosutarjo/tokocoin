import { NextRequest, NextResponse } from "next/server";
import { getOrder, saveOrder, getProduct, saveProduct } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });

  order.status = "gagal";
  order.failReason = body.reason || "Pembayaran tidak valid / tidak dikonfirmasi";
  order.updatedAt = Date.now();
  await saveOrder(order);

  // Restore reserved stock since the transaction failed
  const product = await getProduct(order.productId);
  if (product) {
    await saveProduct({ ...product, stock: product.stock + order.quantity });
  }

  return NextResponse.json({ order });
}
