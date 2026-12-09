import { NextResponse } from "next/server";
import { getSnapshot } from "@/lib/store";

export async function GET() {
  const snapshot = getSnapshot();
  return NextResponse.json({
    status: "ok",
    app: "mylaundry-productivity",
    database: {
      mode: snapshot.dbMode,
      configured: Boolean(process.env.DATABASE_URL),
      status: "ready",
    },
    authConfigured: Boolean(process.env.AUTH_SECRET),
    timestamp: new Date().toISOString(),
  });
}
