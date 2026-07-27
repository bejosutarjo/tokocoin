import { NextRequest, NextResponse } from "next/server";
import { getOrder, saveOrder } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });

  order.status = "diproses";
  order.updatedAt = Date.now();
  await saveOrder(order);
  return NextResponse.json({ order });
}
