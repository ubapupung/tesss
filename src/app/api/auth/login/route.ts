import { NextResponse } from "next/server";
import {
  authenticateByPin,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: string; name?: string };
    const pin = String(body.pin ?? "").trim();

    if (!pin) {
      return NextResponse.json(
        { error: "PIN akses wajib diisi." },
        { status: 400 }
      );
    }

    const user = authenticateByPin(pin, body.name);
    if (!user) {
      return NextResponse.json(
        { error: "PIN akses tidak valid. Gunakan PIN Manager atau Operator." },
        { status: 401 }
      );
    }

    const token = signSessionToken(user);
    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
