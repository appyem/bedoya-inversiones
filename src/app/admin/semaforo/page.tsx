"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Loader2,
  MessageCircle,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Bell,
  Flame,
  User,
  Calendar,
} from "lucide-react";
import { getActiveCredits } from "@/services/credits";
import type { Credit } from "@/lib/types";

interface TrafficLightState {
  color: "overdue" | "1day" | "2days" | "1week" | "onTime";
  label: string;
  daysRemaining: number;
}

function getTrafficLightState(credit: Credit): TrafficLightState {
  const now = new Date();
  const nextDue = credit.nextDueDate;

  if (!nextDue) {
    return { color: "onTime", label: "Al día", daysRemaining: 999 };
  }

  const diffMs = nextDue.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs <= 0) {
    return { color: "overdue", label: "Vencida", daysRemaining: 0 };
  } else if (daysRemaining <= 1) {
    return { color: "1day", label: "1 día", daysRemaining };
  } else if (daysRemaining <= 2) {
    return { color: "2days", label: "2 días", daysRemaining };
  } else if (daysRemaining <= 7) {
    return { color: "1week", label: "1 semana", daysRemaining };
  } else {
    return { color: "onTime", label: "Al día", daysRemaining };
  }
}

const COLOR_STYLES: Record<TrafficLightState["color"], { bg: string; text: string; border: string }> = {
  overdue: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30" },
  "1day": { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/30" },
  "2days": { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/30" },
  "1week": { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/30" },
  onTime: { bg: "bg-bedoya-gold/10", text: "text-bedoya-gold", border: "border-bedoya-gold/30" },
};

const FREQUENCY_LABELS: Record<string, string> = {
  daily: "Diario",
  weekly: "Semanal",
  biweekly: "Quincenal",
  monthly: "Mensual",
};

export default function AdminTrafficLightPage() {
  const [credits, setCredits] = useState<Credit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | TrafficLightState["color"]>("all");

  useEffect(() => {
    let isMounted = true;

    const loadCredits = async () => {
      try {
        const data = await getActiveCredits();
        if (isMounted) setCredits(data);
      } catch (error: unknown) {
        console.error("[admin/semaforo] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadCredits();
    return () => { isMounted = false; };
  }, []);

  const creditsWithState = credits.map((credit) => ({
    credit,
    state: getTrafficLightState(credit),
  }));

  const filteredCredits = filter === "all"
    ? creditsWithState
    : creditsWithState.filter((c) => c.state.color === filter);

  const counts = {
    overdue: creditsWithState.filter((c) => c.state.color === "overdue").length,
    "1day": creditsWithState.filter((c) => c.state.color === "1day").length,
    "2days": creditsWithState.filter((c) => c.state.color === "2days").length,
    "1week": creditsWithState.filter((c) => c.state.color === "1week").length,
    onTime: creditsWithState.filter((c) => c.state.color === "onTime").length,
  };

  const handleSendReminder = (credit: Credit, state: TrafficLightState) => {
    const phone = credit.client.phone.replace(/\D/g, "");
    const message = `Hola ${credit.client.fullName}\n\nPróxima cuota: $${credit.installmentValue.toLocaleString("es-CO")}\nVence: ${credit.nextDueDate?.toLocaleDateString("es-CO")}\nSaldo pendiente: $${credit.remainingBalance.toLocaleString("es-CO")}\n\nInversiones Bedoya | Tu tienda virtual`;

    // api.whatsapp.com fuerza la apertura de la app nativa en móviles
    const url = `https://api.whatsapp.com/send?phone=57${phone}&text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-bedoya-gold" />
        <p className="ml-3 text-sm text-white/60">Cargando semáforo...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          🚦 Semáforo de Pagos
        </h1>
        <p className="mt-1 text-sm text-white/60">
          Estado de cuotas de créditos activos
        </p>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "all"
              ? "bg-bedoya-gold text-bedoya-navy"
              : "border border-bedoya-gold/20 text-white hover:bg-bedoya-gold/10"
          }`}
        >
          Todos ({credits.length})
        </button>
        <button
          onClick={() => setFilter("overdue")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "overdue"
              ? "bg-red-500 text-white"
              : "border border-red-500/20 text-red-400 hover:bg-red-500/10"
          }`}
        >
          🔴 Vencidas ({counts.overdue})
        </button>
        <button
          onClick={() => setFilter("1day")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "1day"
              ? "bg-orange-500 text-white"
              : "border border-orange-500/20 text-orange-400 hover:bg-orange-500/10"
          }`}
        >
          🟠 1 día ({counts["1day"]})
        </button>
        <button
          onClick={() => setFilter("2days")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "2days"
              ? "bg-yellow-500 text-bedoya-navy"
              : "border border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/10"
          }`}
        >
          🟡 2 días ({counts["2days"]})
        </button>
        <button
          onClick={() => setFilter("1week")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "1week"
              ? "bg-green-500 text-white"
              : "border border-green-500/20 text-green-400 hover:bg-green-500/10"
          }`}
        >
          🟢 1 semana ({counts["1week"]})
        </button>
        <button
          onClick={() => setFilter("onTime")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            filter === "onTime"
              ? "bg-bedoya-gold text-bedoya-navy"
              : "border border-bedoya-gold/20 text-bedoya-gold hover:bg-bedoya-gold/10"
          }`}
        >
          ✅ Al día ({counts.onTime})
        </button>
      </div>

      {/* Tabla */}
      {filteredCredits.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-bedoya-gold/20 bg-bedoya-navy/40 py-16 text-center">
          <CheckCircle2 className="mb-3 h-12 w-12 text-bedoya-gold/40" />
          <p className="text-lg font-semibold text-white">No hay créditos en este estado</p>
          <p className="mt-1 text-sm text-white/60">Todo está bajo control.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-bedoya-gold/10 bg-bedoya-navy/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Estado</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Próxima Cuota</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Frecuencia</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Saldo</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bedoya-gold/10">
                {filteredCredits.map(({ credit, state }) => {
                  const colors = COLOR_STYLES[state.color];
                  const canSendReminder = state.color !== "onTime";

                  return (
                    <tr key={credit.id} className="transition hover:bg-bedoya-gold/5">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${colors.bg} ${colors.text} ${colors.border} border`}>
                          {state.color === "overdue" && <AlertTriangle className="h-3 w-3" />}
                          {state.color === "1day" && <Flame className="h-3 w-3" />}
                          {state.color === "2days" && <Clock className="h-3 w-3" />}
                          {state.color === "1week" && <Clock className="h-3 w-3" />}
                          {state.color === "onTime" && <CheckCircle2 className="h-3 w-3" />}
                          {state.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <p className="font-semibold text-white">{credit.client.fullName}</p>
                        <p className="text-xs text-bedoya-gold">📱 {credit.client.phone}</p>
                        <p className="text-xs text-white/50">CC: {credit.client.idNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/70">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {credit.nextDueDate?.toLocaleDateString("es-CO") || "N/A"}
                        </div>
                        {state.color !== "overdue" && state.color !== "onTime" && (
                          <span className="text-xs text-white/50">
                            (en {state.daysRemaining} día{state.daysRemaining !== 1 ? "s" : ""})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-white/70">
                        {FREQUENCY_LABELS[credit.frequency] || credit.frequency}
                        <br />
                        <span className="text-xs text-white/50">
                          {credit.numberOfInstallments} cuotas × ${credit.installmentValue.toLocaleString("es-CO")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-bedoya-gold">
                        ${credit.remainingBalance.toLocaleString("es-CO")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canSendReminder ? (
                          <button
                            onClick={() => handleSendReminder(credit, state)}
                            className="inline-flex items-center gap-1 rounded-lg bg-bedoya-gold px-3 py-1.5 text-xs font-bold text-bedoya-navy transition hover:bg-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-bedoya-gold/10 px-3 py-1.5 text-xs font-semibold text-white/40">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Al día
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}