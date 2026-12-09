import { NextResponse } from "next/server";
import { createOrder, updateOrderStage } from "@/lib/store";
import type { OrderStage, PriorityLevel, ServiceType } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      serviceType?: ServiceType;
      weightKg?: number;
      itemsCount?: number;
      priority?: PriorityLevel;
      notes?: string;
    };

    if (!body.customerName?.trim() || !body.weightKg || body.weightKg <= 0) {
      return NextResponse.json(
        { error: "Nama pelanggan dan berat (kg) wajib diisi." },
        { status: 400 }
      );
    }

    const order = createOrder({
      customerName: body.customerName,
      serviceType: body.serviceType || "Reguler",
      weightKg: Number(body.weightKg),
      itemsCount: Number(body.itemsCount) || 1,
      priority: body.priority || "Normal",
      notes: body.notes,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal membuat batch produksi." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      orderId?: string;
      stage?: OrderStage;
      assignedStaffId?: string | null;
    };

    if (!body.orderId || !body.stage) {
      return NextResponse.json(
        { error: "orderId dan stage wajib diisi." },
        { status: 400 }
      );
    }

    const order = updateOrderStage(
      body.orderId,
      body.stage,
      body.assignedStaffId
    );
    if (!order) {
      return NextResponse.json(
        { error: "Order produksi tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui tahap produksi." },
      { status: 400 }
    );
  }
}
