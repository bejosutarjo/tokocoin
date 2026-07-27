import { NextRequest, NextResponse } from "next/server";
import { getProduct, saveProduct, deleteProduct } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const existing = await getProduct(id);
  if (!existing) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  const body = await req.json();
  const updated = {
    ...existing,
    name: body.name ?? existing.name,
    icon: body.icon ?? existing.icon,
    price: body.price !== undefined ? Number(body.price) : existing.price,
    stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
    costPrice: body.costPrice !== undefined ? Number(body.costPrice) : existing.costPrice,
    description: body.description ?? existing.description,
    category: body.category ?? existing.category,
    active: body.active !== undefined ? body.active : existing.active,
  };
  await saveProduct(updated);
  return NextResponse.json({ product: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await deleteProduct(id);
  return NextResponse.json({ ok: true });
}
