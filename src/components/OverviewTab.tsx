"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Gauge,
  PackageCheck,
  Scale,
  TrendingUp,
} from "lucide-react";
import type { ProductivitySnapshot, OrderStage } from "@/lib/types";

interface OverviewTabProps {
  snapshot: ProductivitySnapshot;
  onNavigate: (tab: "produksi" | "mesin" | "tim" | "inventaris") => void;
}

const STAGE_LABELS: Record<OrderStage, string> = {
  antrean: "Antrean",
  cuci: "Cuci",
  kering: "Kering",
  setrika: "Setrika & Lipat",
  qc: "Quality Check",
  siap: "Siap Diambil",
};

export function OverviewTab({ snapshot, onNavigate }: OverviewTabProps) {
  const totalKg = snapshot.orders.reduce((sum, o) => sum + o.weightKg, 0);
  const completedKg = snapshot.orders
    .filter((o) => o.stage === "siap")
    .reduce((sum, o) => sum + o.weightKg, 0);
  const activeOrders = snapshot.orders.filter((o) => o.stage !== "siap");
  const targetPct = Math.min(
    100,
    Math.round((totalKg / Math.max(1, snapshot.dailyTargetKg)) * 100)
  );

  const runningMachines = snapshot.machines.filter(
    (m) => m.status === "Berjalan"
  ).length;
  const readyToUnload = snapshot.machines.filter((m) => m.status === "Selesai");
  const avgUtil = Math.round(
    snapshot.machines.reduce((sum, m) => sum + m.utilizationPct, 0) /
      Math.max(1, snapshot.machines.length)
  );

  const urgentOrders = snapshot.orders.filter((o) => {
    if (o.stage === "siap") return false;
    const msLeft = new Date(o.slaDeadline).getTime() - Date.now();
    return msLeft < 3 * 3600 * 1000;
  });

  const lowStockItems = snapshot.inventory.filter(
    (i) => i.stock <= i.minStock
  );

  const completedTasks = snapshot.tasks.filter((t) => t.completed).length;
  const avgSla = Math.round(
    snapshot.staff.reduce((sum, s) => sum + s.slaAccuracyPct, 0) /
      Math.max(1, snapshot.staff.length)
  );

  const stageCounts = (Object.keys(STAGE_LABELS) as OrderStage[]).map(
    (stage) => ({
      stage,
      label: STAGE_LABELS[stage],
      count: snapshot.orders.filter((o) => o.stage === stage).length,
      kg: snapshot.orders
        .filter((o) => o.stage === stage)
        .reduce((s, o) => s + o.weightKg, 0),
    })
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Volume Produksi
            </span>
            <span className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <Scale className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {totalKg.toFixed(1)} kg
            </span>
            <span className="text-xs text-slate-500">
              / {snapshot.dailyTargetKg} kg target
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-teal-600 h-full rounded-full transition-all"
              style={{ width: `${targetPct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {completedKg.toFixed(1)} kg siap diambil ({targetPct}% target harian)
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Batch Aktif
            </span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <PackageCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {activeOrders.length}
            </span>
            <span className="text-xs text-slate-500">
              order dalam proses
            </span>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            <span className="font-semibold text-amber-600">
              {urgentOrders.length} batch
            </span>{" "}
            mendekati batas SLA (&lt; 3 jam)
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Utilisasi Mesin
            </span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Cpu className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {avgUtil}%
            </span>
            <span className="text-xs text-slate-500">
              ({runningMachines} berjalan)
            </span>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            {readyToUnload.length > 0 ? (
              <span className="font-semibold text-emerald-600">
                {readyToUnload.length} mesin selesai — siap unloading
              </span>
            ) : (
              "Semua siklus mesin terpantau normal"
            )}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ketepatan SLA & SOP
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Gauge className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {avgSla}%
            </span>
            <span className="text-xs text-slate-500">rata-rata tim</span>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Checklist SOP:{" "}
            <span className="font-semibold text-slate-700">
              {completedTasks}/{snapshot.tasks.length} selesai
            </span>
          </p>
        </div>
      </div>

      {/* Bottleneck & Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Distribusi Alur Produksi
              </h2>
              <p className="text-xs text-slate-500">
                Pantau kepadatan tiap stasiun kerja untuk mencegah bottleneck
              </p>
            </div>
            <button
              onClick={() => onNavigate("produksi")}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 cursor-pointer"
            >
              Buka Kanban →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {stageCounts.map((item) => (
              <div
                key={item.stage}
                onClick={() => onNavigate("produksi")}
                className="rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-teal-50/50 hover:border-teal-200 p-3.5 transition cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-500">
                  {item.label}
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-xl font-bold text-slate-900 tabular-nums">
                    {item.count}
                  </span>
                  <span className="text-xs font-medium text-slate-600 tabular-nums">
                    {item.kg.toFixed(1)} kg
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">
              Prioritas & Peringatan
            </h2>
          </div>

          <div className="space-y-3">
            {urgentOrders.slice(0, 3).map((ord) => {
              const minsLeft = Math.max(
                0,
                Math.round(
                  (new Date(ord.slaDeadline).getTime() - Date.now()) / 60000
                )
              );
              return (
                <div
                  key={ord.id}
                  onClick={() => onNavigate("produksi")}
                  className="rounded-xl bg-amber-50 border border-amber-200 p-3 cursor-pointer hover:bg-amber-100/70 transition"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                    <span>{ord.code}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {minsLeft} mnt lagi
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1 truncate">
                    {ord.customerName} • {ord.serviceType}
                  </p>
                </div>
              );
            })}

            {readyToUnload.map((m) => (
              <div
                key={m.id}
                onClick={() => onNavigate("mesin")}
                className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 cursor-pointer hover:bg-emerald-100/70 transition"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                  <span>
                    {m.code} ({m.name})
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-xs text-emerald-800 mt-1">
                  Siklus selesai ({m.currentOrderCode}) — segera pindahkan
                </p>
              </div>
            ))}

            {lowStockItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate("inventaris")}
                className="rounded-xl bg-rose-50 border border-rose-200 p-3 cursor-pointer hover:bg-rose-100/70 transition"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-rose-900">
                  <span>Stok Menipis: {item.name}</span>
                  <span>
                    {item.stock} {item.unit}
                  </span>
                </div>
                <p className="text-xs text-rose-800 mt-1">
                  Di bawah batas minimum ({item.minStock} {item.unit})
                </p>
              </div>
            ))}

            {urgentOrders.length === 0 &&
              readyToUnload.length === 0 &&
              lowStockItems.length === 0 && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center text-xs text-slate-500">
                  <TrendingUp className="w-5 h-5 text-teal-600 mx-auto mb-1.5" />
                  Operasional berjalan optimal tanpa hambatan kritis.
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
