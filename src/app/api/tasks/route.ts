import { NextResponse } from "next/server";
import { addSopTask, toggleSopTask } from "@/lib/store";
import type { SopTask } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      title?: string;
      category?: SopTask["category"];
      assignedRole?: string;
      dueTime?: string;
    };

    if (!body.title?.trim()) {
      return NextResponse.json(
        { error: "Judul tugas SOP wajib diisi." },
        { status: 400 }
      );
    }

    const task = addSopTask({
      title: body.title,
      category: body.category || "Operasional",
      assignedRole: body.assignedRole || "Tim Operasional",
      dueTime: body.dueTime || "17:00",
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah tugas SOP." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      taskId?: string;
      completedBy?: string;
    };

    if (!body.taskId) {
      return NextResponse.json(
        { error: "taskId wajib diisi." },
        { status: 400 }
      );
    }

    const task = toggleSopTask(body.taskId, body.completedBy);
    if (!task) {
      return NextResponse.json(
        { error: "Tugas SOP tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ task });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui tugas SOP." },
      { status: 400 }
    );
  }
}
