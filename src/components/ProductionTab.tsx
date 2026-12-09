"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Clock,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import type {
  OrderStage,
  PriorityLevel,
  ProductionOrder,
  ServiceType,
  StaffMember,
} from "@/lib/types";

interface ProductionTabProps {
  orders: ProductionOrder[];
  staff: StaffMember[];
  onCreateOrder: (payload: {
    customerName: string;
    serviceType: ServiceType;
    weightKg: number;
    itemsCount: number;
    priority: PriorityLevel;
    notes?: string;
  }) => Promise<void>;
  onAdvanceStage: (
    orderId: string,
    nextStage: OrderStage,
    assignedStaffId?: string | null
  ) => Promise<void>;
}

const STAGES: { key: OrderStage; label: string; color: string }[] = [
  { key: "antrean", label: "Antrean", color: "bg-slate-100 text-slate-700" },
  { key: "cuci", label: "Cuci", color: "bg-sky-100 text-sky-700" },
  { key: "kering", label: "Kering", color: "bg-amber-100 text-amber-800" },
  {
    key: "setrika",
    label: "Setrika & Lipat",
    color: "bg-indigo-100 text-indigo-700",
  },
  { key: "qc", label: "Quality Check", color: "bg-purple-100 text-purple-700" },
  { key: "siap", label: "Siap Diambil", color: "bg-emerald-100 text-emerald-700" },
];

export function ProductionTab({
  orders,
  staff,
  onCreateOrder,
  onAdvanceStage,
}: ProductionTabProps) {
  const [query, setQuery] = useState("");
  const [serviceFilter, setServiceFilter] = useState<string>("Semua");
  const [showModal, setShowModal] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>("Reguler");
  const [weightKg, setWeightKg] = useState("5");
  const [itemsCount, setItemsCount] = useState("15");
  const [priority, setPriority] = useState<PriorityLevel>("Normal");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const filtered = orders.filter((o) => {
    const matchQuery =
      o.code.toLowerCase().includes(query.toLowerCase()) ||
      o.customerName.toLowerCase().includes(query.toLowerCase());
    const matchService =
      serviceFilter === "Semua" || o.serviceType === serviceFilter;
    return matchQuery && matchService;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) return;
    setSubmitting(true);
    try {
      await onCreateOrder({
        customerName,
        serviceType,
        weightKg: Number(weightKg) || 1,
        itemsCount: Number(itemsCount) || 1,
        priority,
        notes: notes || undefined,
      });
      setCustomerName("");
      setNotes("");
      setShowModal(false);
    } finally {
      setSubmitting(false);
    }
  }

  function getNextStage(current: OrderStage): OrderStage | null {
    const idx = STAGES.findIndex((s) => s.key === current);
    if (idx === -1 || idx === STAGES.length - 1) return null;
    return STAGES[idx + 1].key;
  }

  function formatSla(slaDeadline: string, stage: OrderStage) {
    if (stage === "siap") return "Selesai";
    const diffMins = Math.round(
      (new Date(slaDeadline).getTime() - Date.now()) / 60000
    );
    if (diffMins <= 0) return "Lewat SLA";
    if (diffMins < 60) return `${diffMins} mnt`;
    return `${(diffMins / 60).toFixed(1)} jam`;
  }

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-1 items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kode batch atau pelanggan..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="Semua">Semua Layanan</option>
            <option value="Reguler">Reguler</option>
            <option value="Express 6 Jam">Express 6 Jam</option>
            <option value="Kilat 3 Jam">Kilat 3 Jam</option>
            <option value="Dry Clean">Dry Clean</option>
          </select>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-semibold transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Batch Produksi</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 items-start">
        {STAGES.map((stage) => {
          const stageOrders = filtered.filter((o) => o.stage === stage.key);
          const stageKg = stageOrders.reduce((s, o) => s + o.weightKg, 0);
          return (
            <div
              key={stage.key}
              className="bg-slate-100/80 rounded-2xl border border-slate-200 p-3 flex flex-col gap-3 min-h-[260px]"
            >
              <div className="flex items-center justify-between px-1">
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg ${stage.color}`}
                >
                  {stage.label}
                </span>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {stageOrders.length} ({stageKg.toFixed(1)}kg)
                </span>
              </div>

              <div className="space-y-2.5">
                {stageOrders.map((order) => {
                  const next = getNextStage(order.stage);
                  const staffMember = staff.find(
                    (s) => s.id === order.assignedStaffId
                  );
                  const slaText = formatSla(order.slaDeadline, order.stage);
                  const isUrgent =
                    order.priority === "Urgent" || slaText === "Lewat SLA";

                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-mono font-bold text-slate-700">
                          {order.code}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isUrgent
                              ? "bg-rose-100 text-rose-700"
                              : order.priority === "Prioritas"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {order.priority}
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-900 leading-snug">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {order.serviceType} •{" "}
                          <span className="font-semibold text-slate-700">
                            {order.weightKg} kg
                          </span>{" "}
                          ({order.itemsCount} pcs)
                        </p>
                      </div>

                      {order.notes && (
                        <p className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2 py-1 border border-slate-100">
                          {order.notes}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                        <span className="flex items-center gap-1 truncate">
                          <User className="w-3 h-3 shrink-0" />
                          {staffMember ? staffMember.name.split(" ")[0] : "Belum assign"}
                        </span>
                        <span
                          className={`flex items-center gap-1 font-medium ${
                            isUrgent ? "text-rose-600" : "text-slate-600"
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          {slaText}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5">
                        <select
                          aria-label={`Assign staf untuk ${order.code}`}
                          value={order.assignedStaffId || ""}
                          onChange={(e) =>
                            void onAdvanceStage(
                              order.id,
                              order.stage,
                              e.target.value || null
                            )
                          }
                          className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                        >
                          <option value="">Pilih Staf...</option>
                          {staff.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>

                        {next && (
                          <button
                            onClick={() => void onAdvanceStage(order.id, next)}
                            title={`Lanjut ke ${next}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer shrink-0"
                          >
                            <span>Lanjut</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {stageOrders.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400">
                    Tidak ada batch
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Tambah Batch */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
              <h3 className="font-bold text-slate-900">
                Tambah Batch Produksi Baru
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Pelanggan / Mitra
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Hotel Harmoni / Ibu Sari"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Jenis Layanan
                  </label>
                  <select
                    value={serviceType}
                    onChange={(e) =>
                      setServiceType(e.target.value as ServiceType)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Reguler">Reguler (36 Jam)</option>
                    <option value="Express 6 Jam">Express 6 Jam</option>
                    <option value="Kilat 3 Jam">Kilat 3 Jam</option>
                    <option value="Dry Clean">Dry Clean (24 Jam)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as PriorityLevel)
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Prioritas">Prioritas</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Berat (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Jumlah Item (pcs)
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={itemsCount}
                    onChange={(e) => setItemsCount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Catatan Operasional (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Instruksi khusus pencucian atau packing..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-semibold cursor-pointer"
                >
                  {submitting ? "Menyimpan..." : "Simpan Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
