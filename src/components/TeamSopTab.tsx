"use client";

import React, { useState } from "react";
import { CheckSquare, Plus, Square, Users } from "lucide-react";
import type { SopTask, StaffMember } from "@/lib/types";

interface TeamSopTabProps {
  staff: StaffMember[];
  tasks: SopTask[];
  onToggleTask: (taskId: string) => Promise<void>;
  onAddTask: (payload: {
    title: string;
    category: SopTask["category"];
    assignedRole: string;
    dueTime: string;
  }) => Promise<void>;
}

export function TeamSopTab({
  staff,
  tasks,
  onToggleTask,
  onAddTask,
}: TeamSopTabProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<SopTask["category"]>("Operasional");
  const [assignedRole, setAssignedRole] = useState("Operator Cuci");
  const [dueTime, setDueTime] = useState("16:00");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await onAddTask({ title, category, assignedRole, dueTime });
    setTitle("");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Staff Productivity Table */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Produktivitas Tim & Shift Hari Ini
              </h2>
              <p className="text-xs text-slate-500">
                Output kg, kecepatan siklus, dan akurasi SLA per operator
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">Nama & Peran</th>
                <th className="py-2.5 px-3">Shift</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Output</th>
                <th className="py-2.5 px-3 text-right">Order</th>
                <th className="py-2.5 pl-3 text-right">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staff.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.role}</div>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-600">{s.shift}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        s.status === "Aktif"
                          ? "bg-emerald-100 text-emerald-700"
                          : s.status === "Istirahat"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums text-slate-900">
                    {s.processedKgToday.toFixed(1)} kg
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-slate-700">
                    {s.ordersCompletedToday}
                  </td>
                  <td className="py-3 pl-3 text-right font-bold tabular-nums text-teal-700">
                    {s.slaAccuracyPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SOP Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Checklist SOP Harian
          </h2>
          <p className="text-xs text-slate-500">
            {tasks.filter((t) => t.completed).length} dari {tasks.length} tugas
            selesai
          </p>
        </div>

        <div className="space-y-2.5">
          {tasks.map((task) => (
            <button
              key={task.id}
              onClick={() => void onToggleTask(task.id)}
              className={`w-full text-left rounded-xl border p-3 transition flex items-start gap-2.5 cursor-pointer ${
                task.completed
                  ? "bg-emerald-50/60 border-emerald-200"
                  : "bg-slate-50 border-slate-200 hover:bg-slate-100/80"
              }`}
            >
              {task.completed ? (
                <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={`text-xs font-semibold ${
                    task.completed
                      ? "line-through text-slate-500"
                      : "text-slate-900"
                  }`}
                >
                  {task.title}
                </p>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                  <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200">
                    {task.category}
                  </span>
                  <span>{task.dueTime}</span>
                  <span>• {task.assignedRole}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => void handleAdd(e)}
          className="pt-3 border-t border-slate-200 space-y-2.5"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tambah tugas SOP baru..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as SopTask["category"])
              }
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs bg-white"
            >
              <option value="Pembukaan">Pembukaan</option>
              <option value="Operasional">Operasional</option>
              <option value="Mesin">Mesin</option>
              <option value="Penutupan">Penutupan</option>
            </select>
            <input
              type="text"
              value={assignedRole}
              onChange={(e) => setAssignedRole(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Tugas SOP</span>
          </button>
        </form>
      </div>
    </div>
  );
}
