import crypto from "crypto";
import { cookies } from "next/headers";
import type { SessionUser } from "./types";

export const SESSION_COOKIE_NAME = "mylaundry_prod_session";

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    "mylaundry-productivity-fallback-secret-configure-in-env"
  );
}

export function signSessionToken(user: SessionUser): string {
  const payload = {
    user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 hari
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      user: SessionUser;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed.user;
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function authenticateByPin(pin: string, name?: string): SessionUser | null {
  const managerPin = process.env.MANAGER_PIN || "123456";
  const operatorPin = process.env.OPERATOR_PIN || "112233";
  const outlet = process.env.NEXT_PUBLIC_OUTLET_NAME || "Mylaundry.id - Outlet Utama";

  if (pin === managerPin) {
    return {
      id: "usr-mgr-1",
      name: name?.trim() || "Rina Kartika (Manager)",
      role: "Manager",
      outlet,
    };
  }

  if (pin === operatorPin) {
    return {
      id: "usr-op-1",
      name: name?.trim() || "Budi Santoso (Operator)",
      role: "Operator",
      outlet,
    };
  }

  return null;
}
