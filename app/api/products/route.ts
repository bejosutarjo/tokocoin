import { NextRequest, NextResponse } from "next/server";
import { listProducts, saveProduct } from "@/lib/db";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";
import { nanoid } from "nanoid";
import { Product } from "@/lib/types";

export async function GET() {
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const product: Product = {
    id: nanoid(8),
    name: body.name,
    icon: body.icon || "🪙",
    price: Number(body.price) || 0,
    stock: Number(body.stock) || 0,
    costPrice: Number(body.costPrice) || 0,
    description: body.description || "",
    category: body.category || "Umum",
    active: body.active !== false,
    createdAt: Date.now(),
  };
  await saveProduct(product);
  return NextResponse.json({ product });
}
