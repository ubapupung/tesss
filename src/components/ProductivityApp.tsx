"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Cpu,
  Database,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  MachineStatus,
  OrderStage,
  PriorityLevel,
  ProductivitySnapshot,
  ServiceType,
  SessionUser,
  SopTask,
} from "@/lib/types";
import { LoginScreen } from "./LoginScreen";
import { OverviewTab } from "./OverviewTab";
import { ProductionTab } from "./ProductionTab";
import { MachinesTab } from "./MachinesTab";
import { TeamSopTab } from "./TeamSopTab";
import { InventoryTab } from "./InventoryTab";
import { ReportsTab } from "./ReportsTab";

type TabKey =
  | "ringkasan"
  | "produksi"
  | "mesin"
  | "tim"
  | "inventaris"
  | "laporan";

const STORAGE_KEY = "mylaundry_productivity_snapshot_v1";

const NAV_ITEMS: {
  key: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { key: "produksi", label: "Alur Produksi", icon: Layers },
  { key: "mesin", label: "Mesin & Utilisasi", icon: Cpu },
  { key: "tim", label: "Tim & SOP", icon: Users },
  { key: "inventaris", label: "Inventaris", icon: Package },
  { key: "laporan", label: "Laporan", icon: BarChart3 },
];

export function ProductivityApp({
  initialSnapshot,
}: {
  initialSnapshot: ProductivitySnapshot;
}) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [snapshot, setSnapshot] =
    useState<ProductivitySnapshot>(initialSnapshot);
  const [activeTab, setActiveTab] = useState<TabKey>("ringkasan");
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [sessionRes, snapRes] = await Promise.all([
          fetch("/api/auth/session"),
          fetch("/api/snapshot"),
        ]);
        if (sessionRes.ok && active) {
          const sData = (await sessionRes.json()) as {
            user: SessionUser | null;
          };
          setUser(sData.user);
        }
        if (snapRes.ok && active) {
          const serverSnap = (await snapRes.json()) as ProductivitySnapshot;
          const saved = window.localStorage.getItem(STORAGE_KEY);
          if (saved) {
            try {
              const parsed = JSON.parse(saved) as ProductivitySnapshot;
              setSnapshot({ ...serverSnap, ...parsed, dbMode: serverSnap.dbMode });
            } catch {
              setSnapshot(serverSnap);
            }
          } else {
            setSnapshot(serverSnap);
          }
        }
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  function updateSnapshot(updater: (prev: ProductivitySnapshot) => ProductivitySnapshot) {
    setSnapshot((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function handleCreateOrder(payload: {
    customerName: string;
    serviceType: ServiceType;
    weightKg: number;
    itemsCount: number;
    priority: PriorityLevel;
    notes?: string;
  }) {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        order: ProductivitySnapshot["orders"][number];
      };
      updateSnapshot((prev) => ({
        ...prev,
        orders: [data.order, ...prev.orders],
      }));
      showToast(`Batch ${data.order.code} berhasil ditambahkan`);
    }
  }

  async function handleAdvanceStage(
    orderId: string,
    nextStage: OrderStage,
    assignedStaffId?: string | null
  ) {
    updateSnapshot((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              stage: nextStage,
              assignedStaffId:
                assignedStaffId !== undefined
                  ? assignedStaffId
                  : o.assignedStaffId,
              updatedAt: new Date().toISOString(),
            }
          : o
      ),
    }));

    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, stage: nextStage, assignedStaffId }),
    });
    showToast("Status batch produksi diperbarui");
  }

  async function handleUpdateMachine(
    machineId: string,
    status: MachineStatus,
    currentOrderCode?: string | null
  ) {
    updateSnapshot((prev) => ({
      ...prev,
      machines: prev.machines.map((m) => {
        if (m.id !== machineId) return m;
        const isStarting = status === "Berjalan" && m.status !== "Berjalan";
        return {
          ...m,
          status,
          currentOrderCode:
            currentOrderCode !== undefined
              ? currentOrderCode
              : status === "Tersedia" || status === "Maintenance"
                ? null
                : m.currentOrderCode,
          remainingMinutes: status === "Berjalan" ? m.cycleMinutes : 0,
          cyclesToday: isStarting ? m.cyclesToday + 1 : m.cyclesToday,
          utilizationPct: isStarting
            ? Math.min(100, m.utilizationPct + 6)
            : m.utilizationPct,
        };
      }),
    }));

    await fetch("/api/machines", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ machineId, status, currentOrderCode }),
    });
    showToast(`Status mesin diperbarui ke ${status}`);
  }

  async function handleToggleTask(taskId: string) {
    updateSnapshot((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedBy: !t.completed ? user?.name || "Tim" : undefined,
            }
          : t
      ),
    }));

    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, completedBy: user?.name }),
    });
  }

  async function handleAddTask(payload: {
    title: string;
    category: SopTask["category"];
    assignedRole: string;
    dueTime: string;
  }) {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { task: SopTask };
      updateSnapshot((prev) => ({
        ...prev,
        tasks: [...prev.tasks, data.task],
      }));
      showToast("Tugas SOP baru ditambahkan");
    }
  }

  async function handleAdjustStock(itemId: string, delta: number) {
    updateSnapshot((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.id === itemId
          ? {
              ...item,
              stock: Math.max(0, Number((item.stock + delta).toFixed(1))),
            }
          : item
      ),
    }));

    await fetch("/api/inventory", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, delta }),
    });
    showToast(delta > 0 ? "Stok berhasil ditambah" : "Pemakaian stok dicatat");
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Memuat Mylaundry Productivity...
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        outletName={snapshot.outletName}
        onSuccess={(loggedInUser) => setUser(loggedInUser)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                  Mylaundry Productivity
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  <Database className="w-3 h-3" />
                  {snapshot.dbMode === "postgres" ? "PostgreSQL" : "Standalone"}
                </span>
              </div>
              <p className="text-xs text-slate-500">{snapshot.outletName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-bold text-slate-900">{user.name}</div>
              <div className="text-[11px] text-teal-700 font-medium">
                {user.role}
              </div>
            </div>
            <button
              onClick={() => void handleLogout()}
              title="Keluar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-7xl mx-auto mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-teal-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "ringkasan" && (
          <OverviewTab
            snapshot={snapshot}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}
        {activeTab === "produksi" && (
          <ProductionTab
            orders={snapshot.orders}
            staff={snapshot.staff}
            onCreateOrder={handleCreateOrder}
            onAdvanceStage={handleAdvanceStage}
          />
        )}
        {activeTab === "mesin" && (
          <MachinesTab
            machines={snapshot.machines}
            onUpdateStatus={handleUpdateMachine}
          />
        )}
        {activeTab === "tim" && (
          <TeamSopTab
            staff={snapshot.staff}
            tasks={snapshot.tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
          />
        )}
        {activeTab === "inventaris" && (
          <InventoryTab
            items={snapshot.inventory}
            onAdjustStock={handleAdjustStock}
          />
        )}
        {activeTab === "laporan" && <ReportsTab snapshot={snapshot} />}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
