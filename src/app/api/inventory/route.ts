import { NextResponse } from "next/server";
import { adjustInventoryStock } from "@/lib/store";

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      itemId?: string;
      delta?: number;
    };

    if (!body.itemId || typeof body.delta !== "number" || Number.isNaN(body.delta)) {
      return NextResponse.json(
        { error: "itemId dan delta angka wajib diisi." },
        { status: 400 }
      );
    }

    const item = adjustInventoryStock(body.itemId, body.delta);
    if (!item) {
      return NextResponse.json(
        { error: "Item inventaris tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ item });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui stok inventaris." },
      { status: 400 }
    );
  }
}
