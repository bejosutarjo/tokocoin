import { NextRequest, NextResponse } from "next/server";
import { listOrders, saveOrder, getProduct, saveProduct, getStoreConfig } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";
import { nanoid } from "nanoid";
import { Order } from "@/lib/types";
import { notifyOwnerWA } from "@/lib/wa";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { productId, gameId, itemValue, quantity, paymentMethod, bankAccountId, proofImage, customerContact } = body;

  const product = await getProduct(productId);
  if (!product || !product.active) {
    return NextResponse.json({ error: "Produk tidak ditemukan atau tidak aktif" }, { status: 404 });
  }
  if (!gameId) {
    return NextResponse.json({ error: "ID Game wajib diisi" }, { status: 400 });
  }
  const qty = Math.max(1, Number(quantity) || 1);
  if (product.stock < qty) {
    return NextResponse.json({ error: "Stok tidak mencukupi" }, { status: 400 });
  }

  const order: Order = {
    id: `TC${Date.now()}${nanoid(4).toUpperCase()}`,
    productId: product.id,
    productName: product.name,
    productPrice: product.price,
    gameId,
    itemValue: itemValue || product.name,
    quantity: qty,
    totalPrice: product.price * qty,
    paymentMethod: paymentMethod === "bank" ? "bank" : "qris",
    bankAccountId,
    proofImage,
    status: "menunggu",
    customerContact,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await saveOrder(order);

  // Reserve stock immediately to avoid overselling while awaiting approval
  await saveProduct({ ...product, stock: product.stock - qty });

  const config = await getStoreConfig();
  let waLink = "";
  try {
    waLink = await notifyOwnerWA(config, order);
  } catch {
    // ignore — order already saved
  }

  return NextResponse.json({ order, waLink });
}
