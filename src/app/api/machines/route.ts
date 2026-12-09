import { NextResponse } from "next/server";
import { updateMachineStatus } from "@/lib/store";
import type { MachineStatus } from "@/lib/types";

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      machineId?: string;
      status?: MachineStatus;
      currentOrderCode?: string | null;
    };

    if (!body.machineId || !body.status) {
      return NextResponse.json(
        { error: "machineId dan status wajib diisi." },
        { status: 400 }
      );
    }

    const machine = updateMachineStatus(
      body.machineId,
      body.status,
      body.currentOrderCode
    );
    if (!machine) {
      return NextResponse.json(
        { error: "Mesin tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ machine });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui status mesin." },
      { status: 400 }
    );
  }
}
