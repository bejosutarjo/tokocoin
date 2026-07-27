import { NextRequest, NextResponse } from "next/server";
import { getStoreConfig, setStoreConfig, getOwner, setOwner } from "@/lib/db";
import { verifySession, SESSION_COOKIE, hashPassword, verifyPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!verifySession(token)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cfg = await getStoreConfig();
  return NextResponse.json({ config: cfg });
}

export async function PUT(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = verifySession(token);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const current = await getStoreConfig();

  // Optional account/password change
  if (body.accountChange) {
    const owner = await getOwner();
    if (!owner) return NextResponse.json({ error: "Akun owner tidak ditemukan" }, { status: 404 });
    const { currentPassword, newUsername, newPassword } = body.accountChange;
    if (!verifyPassword(currentPassword, owner.passwordHash)) {
      return NextResponse.json({ error: "Password saat ini salah" }, { status: 401 });
    }
    await setOwner({
      username: newUsername || owner.username,
      passwordHash: newPassword ? hashPassword(newPassword) : owner.passwordHash,
    });
  }

  const updated = {
    ...current,
    ...body.config,
    contact: { ...current.contact, ...(body.config?.contact || {}) },
    theme: { ...current.theme, ...(body.config?.theme || {}) },
    waGateway: { ...current.waGateway, ...(body.config?.waGateway || {}) },
  };
  await setStoreConfig(updated);
  return NextResponse.json({ config: updated });
}
