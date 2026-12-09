export type OrderStage =
  | "antrean"
  | "cuci"
  | "kering"
  | "setrika"
  | "qc"
  | "siap";

export type ServiceType = "Reguler" | "Express 6 Jam" | "Kilat 3 Jam" | "Dry Clean";

export type PriorityLevel = "Normal" | "Prioritas" | "Urgent";

export interface ProductionOrder {
  id: string;
  code: string;
  customerName: string;
  serviceType: ServiceType;
  weightKg: number;
  itemsCount: number;
  stage: OrderStage;
  priority: PriorityLevel;
  assignedStaffId: string | null;
  machineId: string | null;
  slaDeadline: string; // ISO string
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  notes?: string;
}

export type MachineType = "Washer" | "Dryer" | "Steamer";
export type MachineStatus = "Tersedia" | "Berjalan" | "Selesai" | "Maintenance";

export interface Machine {
  id: string;
  code: string;
  name: string;
  type: MachineType;
  capacityKg: number;
  status: MachineStatus;
  currentOrderCode: string | null;
  cycleMinutes: number;
  remainingMinutes: number;
  cyclesToday: number;
  utilizationPct: number;
}

export type StaffRole = "Manager" | "Supervisor" | "Operator Cuci" | "Operator Setrika" | "QC & Packing";
export type ShiftName = "Pagi (07:00-15:00)" | "Siang (13:00-21:00)" | "Full Shift";

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  shift: ShiftName;
  status: "Aktif" | "Istirahat" | "Off";
  processedKgToday: number;
  ordersCompletedToday: number;
  avgCycleMinutes: number;
  slaAccuracyPct: number;
}

export interface SopTask {
  id: string;
  title: string;
  category: "Pembukaan" | "Operasional" | "Mesin" | "Penutupan";
  assignedRole: string;
  dueTime: string;
  completed: boolean;
  completedBy?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Chemical" | "Packaging" | "Perlengkapan";
  unit: string;
  stock: number;
  minStock: number;
  dailyUsage: number;
  lastRestocked: string;
}

export interface ProductivitySnapshot {
  orders: ProductionOrder[];
  machines: Machine[];
  staff: StaffMember[];
  tasks: SopTask[];
  inventory: InventoryItem[];
  dailyTargetKg: number;
  outletName: string;
  dbMode: "standalone-memory" | "postgres";
}

export interface SessionUser {
  id: string;
  name: string;
  role: "Manager" | "Operator";
  outlet: string;
}
