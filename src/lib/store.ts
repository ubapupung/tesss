import { createInitialSnapshot } from "./seed";
import type {
  InventoryItem,
  Machine,
  MachineStatus,
  OrderStage,
  ProductionOrder,
  ProductivitySnapshot,
  SopTask,
} from "./types";

const globalForStore = globalThis as unknown as {
  __mylaundryProdStore?: ProductivitySnapshot;
};

function getStore(): ProductivitySnapshot {
  if (!globalForStore.__mylaundryProdStore) {
    globalForStore.__mylaundryProdStore = createInitialSnapshot();
  }
  return globalForStore.__mylaundryProdStore;
}

export function getSnapshot(): ProductivitySnapshot {
  const store = getStore();
  return {
    ...store,
    dbMode: process.env.DATABASE_URL ? "postgres" : "standalone-memory",
    outletName: process.env.NEXT_PUBLIC_OUTLET_NAME || store.outletName,
  };
}

export function createOrder(
  input: Pick<
    ProductionOrder,
    "customerName" | "serviceType" | "weightKg" | "itemsCount" | "priority" | "notes"
  >
): ProductionOrder {
  const store = getStore();
  const nextNum = 91 + store.orders.length;
  const slaHours =
    input.serviceType === "Kilat 3 Jam"
      ? 3
      : input.serviceType === "Express 6 Jam"
        ? 6
        : input.serviceType === "Dry Clean"
          ? 24
          : 36;

  const now = new Date();
  const order: ProductionOrder = {
    id: `ord-${Date.now()}`,
    code: `PROD-2026-${String(nextNum).padStart(3, "0")}`,
    customerName: input.customerName.trim(),
    serviceType: input.serviceType,
    weightKg: Number(input.weightKg),
    itemsCount: Number(input.itemsCount),
    stage: "antrean",
    priority: input.priority,
    assignedStaffId: null,
    machineId: null,
    slaDeadline: new Date(now.getTime() + slaHours * 3600 * 1000).toISOString(),
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    notes: input.notes?.trim() || undefined,
  };

  store.orders = [order, ...store.orders];
  return order;
}

export function updateOrderStage(
  orderId: string,
  stage: OrderStage,
  assignedStaffId?: string | null
): ProductionOrder | null {
  const store = getStore();
  const idx = store.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return null;

  const current = store.orders[idx];
  const updated: ProductionOrder = {
    ...current,
    stage,
    assignedStaffId:
      assignedStaffId !== undefined ? assignedStaffId : current.assignedStaffId,
    updatedAt: new Date().toISOString(),
  };

  store.orders[idx] = updated;
  return updated;
}

export function updateMachineStatus(
  machineId: string,
  status: MachineStatus,
  currentOrderCode?: string | null
): Machine | null {
  const store = getStore();
  const idx = store.machines.findIndex((m) => m.id === machineId);
  if (idx === -1) return null;

  const machine = store.machines[idx];
  const isStarting = status === "Berjalan" && machine.status !== "Berjalan";
  const updated: Machine = {
    ...machine,
    status,
    currentOrderCode:
      currentOrderCode !== undefined
        ? currentOrderCode
        : status === "Tersedia" || status === "Maintenance"
          ? null
          : machine.currentOrderCode,
    remainingMinutes:
      status === "Berjalan"
        ? machine.cycleMinutes
        : status === "Selesai" || status === "Tersedia" || status === "Maintenance"
          ? 0
          : machine.remainingMinutes,
    cyclesToday: isStarting ? machine.cyclesToday + 1 : machine.cyclesToday,
    utilizationPct: isStarting
      ? Math.min(100, machine.utilizationPct + 6)
      : machine.utilizationPct,
  };

  store.machines[idx] = updated;
  return updated;
}

export function toggleSopTask(taskId: string, completedBy?: string): SopTask | null {
  const store = getStore();
  const idx = store.tasks.findIndex((t) => t.id === taskId);
  if (idx === -1) return null;

  const task = store.tasks[idx];
  const nextCompleted = !task.completed;
  const updated: SopTask = {
    ...task,
    completed: nextCompleted,
    completedBy: nextCompleted ? completedBy || "Tim Operasional" : undefined,
  };
  store.tasks[idx] = updated;
  return updated;
}

export function addSopTask(
  input: Pick<SopTask, "title" | "category" | "assignedRole" | "dueTime">
): SopTask {
  const store = getStore();
  const task: SopTask = {
    id: `tsk-${Date.now()}`,
    title: input.title.trim(),
    category: input.category,
    assignedRole: input.assignedRole.trim(),
    dueTime: input.dueTime,
    completed: false,
  };
  store.tasks = [...store.tasks, task];
  return task;
}

export function adjustInventoryStock(
  itemId: string,
  delta: number
): InventoryItem | null {
  const store = getStore();
  const idx = store.inventory.findIndex((i) => i.id === itemId);
  if (idx === -1) return null;

  const item = store.inventory[idx];
  const nextStock = Math.max(0, Number((item.stock + delta).toFixed(1)));
  const updated: InventoryItem = {
    ...item,
    stock: nextStock,
    lastRestocked:
      delta > 0 ? new Date().toISOString().slice(0, 10) : item.lastRestocked,
  };
  store.inventory[idx] = updated;
  return updated;
}
