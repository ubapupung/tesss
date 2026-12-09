"use client";

import React from "react";
import { BarChart3, Download } from "lucide-react";
import type { ProductivitySnapshot, ServiceType } from "@/lib/types";

interface ReportsTabProps {
  snapshot: ProductivitySnapshot;
}

const SERVICES: ServiceType[] = [
  "Reguler",
  "Express 6 Jam",
  "Kilat 3 Jam",
  "Dry Clean",
];

export function ReportsTab({ snapshot }: ReportsTabProps) {
  const serviceStats = SERVICES.map((svc) => {
    const list = snapshot.orders.filter((o) => o.serviceType === svc);
    const kg = list.reduce((s, o) => s + o.weightKg, 0);
    return { service: svc, count: list.length, kg };
  });

  const maxKg = Math.max(1, ...serviceStats.map((s) => s.kg));

  function exportCsv() {
    const headers = [
      "Kode",
      "Pelanggan",
      "Layanan",
      "Berat_Kg",
      "Item_Pcs",
      "Tahap",
      "Prioritas",
      "SLA_Deadline",
    ];
    const rows = snapshot.orders.map((o) => [
      o.code,
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.serviceType,
      o.weightKg,
      o.itemsCount,
      o.stage,
      o.priority,
      o.slaDeadline,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mylaundry-productivity-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-5 h-5 text-teal-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Analitik Produktivitas & SLA
            </h2>
            <p className="text-xs text-slate-500">
              Ringkasan beban kerja per layanan dan ekspor data operasional
            </p>
          </div>
        </div>

        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Produksi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            Volume Produksi per Layanan (kg)
          </h3>
          <div className="space-y-4">
            {serviceStats.map((stat) => {
              const pct = Math.round((stat.kg / maxKg) * 100);
              return (
                <div key={stat.service} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {stat.service} ({stat.count} batch)
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {stat.kg.toFixed(1)} kg
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-600 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            Ringkasan Efisiensi Mesin
          </h3>
          <div className="space-y-3">
            {snapshot.machines.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-none"
              >
                <div>
                  <span className="font-mono font-bold text-slate-800">
                    {m.code}
                  </span>{" "}
                  <span className="text-slate-600">{m.name}</span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="text-slate-500">{m.cyclesToday} siklus</span>
                  <span className="font-bold text-teal-700 w-10 text-right">
                    {m.utilizationPct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
