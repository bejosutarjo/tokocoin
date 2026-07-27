import { NextRequest, NextResponse } from "next/server";
import { firebaseConfigured } from "@/lib/firebase";
import { isActivated, setActivated, setOwner, setStoreConfig, defaultStoreConfig } from "@/lib/db";
import { hashPassword, signSession, SESSION_COOKIE } from "@/lib/auth";

export async function GET() {
  if (!firebaseConfigured()) {
    return NextResponse.json({ activated: false, firebaseConfigured: false });
  }
  const activated = await isActivated();
  return NextResponse.json({ activated, firebaseConfigured: true });
}

export async function POST(req: NextRequest) {
  if (!firebaseConfigured()) {
    return NextResponse.json(
      { error: "Firebase belum dikonfigurasi di environment variables (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)." },
      { status: 500 }
    );
  }

  const already = await isActivated();
  if (already) {
    return NextResponse.json({ error: "Aplikasi sudah diaktivasi sebelumnya." }, { status: 400 });
  }

  const body = await req.json();
  const { username, password, storeName, whatsapp, ownerNumber } = body;

  if (!username || !password || String(password).length < 6) {
    return NextResponse.json(
      { error: "Username wajib diisi dan password minimal 6 karakter." },
      { status: 400 }
    );
  }

  await setOwner({ username, passwordHash: hashPassword(password) });
  await setStoreConfig({
    ...defaultStoreConfig,
    storeName: storeName || defaultStoreConfig.storeName,
    contact: { ...defaultStoreConfig.contact, whatsapp: whatsapp || "" },
    waGateway: { ...defaultStoreConfig.waGateway, ownerNumber: ownerNumber || whatsapp || "" },
  });
  await setActivated();

  const token = signSession({ role: "owner", username });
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
