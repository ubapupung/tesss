"use client";

import React from "react";
import { Minus, Package, Plus } from "lucide-react";
import type { InventoryItem } from "@/lib/types";

interface InventoryTabProps {
  items: InventoryItem[];
  onAdjustStock: (itemId: string, delta: number) => Promise<void>;
}

export function InventoryTab({ items, onAdjustStock }: InventoryTabProps) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Package className="w-5 h-5 text-teal-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Inventaris Chemical & Packaging
            </h2>
            <p className="text-xs text-slate-500">
              Pantau stok bahan habis pakai agar operasional tidak terhenti
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => {
          const isLow = item.stock <= item.minStock;
          const daysLeft =
            item.dailyUsage > 0
              ? Math.floor(item.stock / item.dailyUsage)
              : 99;

          return (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 ${
                isLow ? "border-rose-300 bg-rose-50/20" : "border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                      {item.name}
                    </h3>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      isLow
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {isLow ? "Stok Menipis" : "Aman"}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-slate-900 tabular-nums">
                      {item.stock}
                    </span>{" "}
                    <span className="text-xs font-medium text-slate-500">
                      {item.unit}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Min: {item.minStock} {item.unit} • Estimasi {daysLeft} hari
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => void onAdjustStock(item.id, -1)}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-slate-200 hover:bg-slate-100 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                  <span>Pakai 1 {item.unit}</span>
                </button>
                <button
                  onClick={() => void onAdjustStock(item.id, 5)}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Restock +5</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
