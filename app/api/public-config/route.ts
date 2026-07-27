import { NextResponse } from "next/server";
import { getStoreConfig } from "@/lib/db";

export async function GET() {
  const cfg = await getStoreConfig();
  // Never leak the WA gateway token to the public frontend
  const { waGateway, ...safe } = cfg;
  return NextResponse.json({
    config: { ...safe, hasWaGateway: waGateway.provider !== "none" },
  });
}
