import { NextRequest, NextResponse } from "next/server";
import { getOwner } from "@/lib/db";
import { verifyPassword, signSession, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password } = await req.json();
  const owner = await getOwner();

  if (!owner || owner.username !== username || !verifyPassword(password, owner.passwordHash)) {
    return NextResponse.json({ error: "Username atau password salah." }, { status: 401 });
  }

  const token = signSession({ role: "owner", username: owner.username });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
