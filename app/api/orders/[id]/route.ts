import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
  // Don't leak the proof image / full internal data to public status check
  const { proofImage, ...safe } = order;
  return NextResponse.json({ order: safe });
}
