"use client";

import React from "react";
import { CheckCircle2, Cpu, Play, Wrench, RotateCcw } from "lucide-react";
import type { Machine, MachineStatus } from "@/lib/types";

interface MachinesTabProps {
  machines: Machine[];
  onUpdateStatus: (
    machineId: string,
    status: MachineStatus,
    currentOrderCode?: string | null
  ) => Promise<void>;
}

const STATUS_BADGE: Record<MachineStatus, string> = {
  Tersedia: "bg-slate-100 text-slate-700",
  Berjalan: "bg-sky-100 text-sky-700",
  Selesai: "bg-emerald-100 text-emerald-700",
  Maintenance: "bg-rose-100 text-rose-700",
};

export function MachinesTab({ machines, onUpdateStatus }: MachinesTabProps) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Monitoring Mesin & Utilisasi Harian
          </h2>
          <p className="text-xs text-slate-500">
            Kelola siklus Washer, Dryer, dan Setrika Uap secara real-time
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700">
            Berjalan: {machines.filter((m) => m.status === "Berjalan").length}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700">
            Selesai: {machines.filter((m) => m.status === "Selesai").length}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            Tersedia: {machines.filter((m) => m.status === "Tersedia").length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {machines.map((m) => (
          <div
            key={m.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-mono font-bold text-slate-500">
                      {m.code} • {m.type} ({m.capacityKg} kg)
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{m.name}</h3>
                  </div>
                </div>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_BADGE[m.status]}`}
                >
                  {m.status}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Sisa Waktu</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    {m.status === "Berjalan" ? `${m.remainingMinutes} mnt` : "-"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Siklus Hari Ini</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums">
                    {m.cyclesToday}x
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Utilisasi</div>
                  <div className="text-sm font-bold text-teal-700 tabular-nums">
                    {m.utilizationPct}%
                  </div>
                </div>
              </div>

              {m.currentOrderCode && (
                <p className="mt-3 text-xs text-slate-600">
                  Batch aktif:{" "}
                  <span className="font-mono font-semibold text-slate-900">
                    {m.currentOrderCode}
                  </span>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              {m.status === "Tersedia" && (
                <button
                  onClick={() =>
                    void onUpdateStatus(m.id, "Berjalan", "BATCH-BARU")
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2 text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Mulai Siklus</span>
                </button>
              )}

              {m.status === "Berjalan" && (
                <button
                  onClick={() => void onUpdateStatus(m.id, "Selesai")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tandai Selesai</span>
                </button>
              )}

              {m.status === "Selesai" && (
                <button
                  onClick={() => void onUpdateStatus(m.id, "Tersedia", null)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Kosongkan Mesin</span>
                </button>
              )}

              {m.status === "Maintenance" ? (
                <button
                  onClick={() => void onUpdateStatus(m.id, "Tersedia", null)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white py-2 text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Selesai Perbaikan</span>
                </button>
              ) : (
                <button
                  onClick={() =>
                    void onUpdateStatus(m.id, "Maintenance", null)
                  }
                  title="Set Maintenance"
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 px-3 py-2 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
