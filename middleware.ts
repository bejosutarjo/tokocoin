import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "toko-coin-dev-secret-change-me"
);
const COOKIE_NAME = "toko_coin_session";

async function isValidSession(token: string | undefined) {
  if (!token) return false;
  try {
    await jwtVerify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

// NOTE: Activation status lives in Firestore, which requires the Node.js
// runtime (firebase-admin doesn't run on the Edge runtime that middleware
// uses). So the "must activate first" redirect is handled client-side by
// <ActivationGuard> in the root layout instead of here. This middleware only
// protects /owner routes using a stateless JWT check, which IS edge-safe.
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/owner")) {
    const session = req.cookies.get(COOKIE_NAME)?.value;
    const valid = await isValidSession(session);
    if (!valid) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/owner/:path*"],
};
