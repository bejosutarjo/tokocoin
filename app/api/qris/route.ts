import { NextRequest, NextResponse } from "next/server";
import { getStoreConfig } from "@/lib/db";
import { generateDynamicQris } from "@/lib/qris";

export async function POST(req: NextRequest) {
  const { amount } = await req.json();
  const config = await getStoreConfig();

  if (!config.qrisString) {
    return NextResponse.json(
      { error: "Owner belum mengatur string QRIS di halaman Pengaturan." },
      { status: 400 }
    );
  }

  try {
    const dynamic = generateDynamicQris(config.qrisString, Number(amount));
    return NextResponse.json({ qris: dynamic });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Gagal membuat QRIS" }, { status: 400 });
  }
}
