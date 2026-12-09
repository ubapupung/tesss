"use client";

import React, { useState } from "react";
import { Lock, Sparkles, UserCheck, ShieldCheck } from "lucide-react";
import type { SessionUser } from "@/lib/types";

interface LoginScreenProps {
  outletName: string;
  onSuccess: (user: SessionUser) => void;
}

export function LoginScreen({ outletName, onSuccess }: LoginScreenProps) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(selectedPin: string, selectedName?: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: selectedPin,
          name: selectedName ?? name,
        }),
      });
      const data = (await res.json()) as { user?: SessionUser; error?: string };
      if (!res.ok || !data.user) {
        setError(data.error || "Gagal masuk. Periksa kembali PIN Anda.");
        return;
      }
      onSuccess(data.user);
    } catch {
      setError("Terjadi gangguan jaringan saat menghubungi server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-6 text-white">
          <div className="flex items-center gap-2.5 text-teal-100 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Mylaundry Productivity</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            Portal Operasional & Produktivitas
          </h1>
          <p className="text-sm text-teal-50/90 mt-1">{outletName}</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleLogin(pin);
          }}
          className="p-6 space-y-4"
        >
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              Nama Operator / Supervisor (Opsional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Rina Kartika"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
              PIN Akses Outlet
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN (default: 123456)"
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>

          <div className="pt-3 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 mb-2.5">
              Akses Cepat Demo:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleLogin("123456", "Rina Kartika (Manager)")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>Demo Manager</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleLogin("112233", "Budi Santoso (Operator)")}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <span>Demo Operator</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
