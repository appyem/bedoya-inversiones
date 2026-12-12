"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Bell,
  TrendingUp,
  CreditCard,
} from "lucide-react";
import { getCreditTrafficLightCounts } from "@/services/credits";
import { getAllProductsForAdmin } from "@/services/admin/products";
import { getAllOrdersForAdmin } from "@/services/admin/orders";

interface DashboardMetrics {
  creditCounts: {
    overdue: number;
    dueIn1Day: number;
    dueIn2Days: number;
    dueIn1Week: number;
    onTime: number;
  };
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  activeCredits: number;
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadMetrics = async () => {
      try {
        console.log("[admin/dashboard] Iniciando carga de métricas...");
        
        const [creditCounts, products, orders] = await Promise.all([
          getCreditTrafficLightCounts(),
          getAllProductsForAdmin(),
          getAllOrdersForAdmin(),
        ]);

        console.log("[admin/dashboard] Datos cargados:", { creditCounts, productsCount: products.length, ordersCount: orders.length });

        if (isMounted) {
          setMetrics({
            creditCounts,
            totalProducts: products.length,
            totalOrders: orders.length,
            pendingOrders: orders.filter((o) => o.status === "pending_payment").length,
            activeCredits: creditCounts.overdue + creditCounts.dueIn1Day + creditCounts.dueIn2Days + creditCounts.dueIn1Week + creditCounts.onTime,
          });
        }
      } catch (error: unknown) {
        console.error("[admin/dashboard] Error al cargar métricas:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadMetrics();
    return () => { isMounted = false; };
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-bedoya-gold border-t-transparent" />
          <p className="text-sm text-white/60">Cargando métricas...</p>
        </div>
      </div>
    );
  }

  const trafficLight = metrics?.creditCounts || {
    overdue: 0,
    dueIn1Day: 0,
    dueIn2Days: 0,
    dueIn1Week: 0,
    onTime: 0,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Panel <span className="text-bedoya-gold">Bedoya</span>
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Gestión de productos, pedidos y créditos. Tu tienda virtual.
        </p>
      </div>

      {/* Semáforo de Pagos */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Bell className="h-5 w-5 text-bedoya-gold" />
            Semáforo de Pagos
          </h2>
          <Link
            href="/admin/semaforo"
            className="inline-flex items-center gap-1 rounded-lg bg-bedoya-gold px-4 py-2 text-sm font-bold text-bedoya-navy transition hover:bg-white"
          >
            Ver semáforo completo
            <TrendingUp className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-red-400">Vencidas</p>
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.overdue}</p>
          </div>

          <div className="rounded-2xl border border-orange-500/20 bg-orange-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-orange-400">1 día</p>
              <Clock className="h-4 w-4 text-orange-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.dueIn1Day}</p>
          </div>

          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-yellow-400">2 días</p>
              <Clock className="h-4 w-4 text-yellow-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.dueIn2Days}</p>
          </div>

          <div className="rounded-2xl border border-green-500/20 bg-green-500/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-green-400">1 semana</p>
              <Bell className="h-4 w-4 text-green-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.dueIn1Week}</p>
          </div>

          <div className="rounded-2xl border border-bedoya-gold/20 bg-bedoya-gold/10 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-bedoya-gold">Al día</p>
              <CheckCircle2 className="h-4 w-4 text-bedoya-gold" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{trafficLight.onTime}</p>
          </div>
        </div>
      </div>

      {/* Métricas Generales */}
      <div className="mb-8">
        <h2 className="mb-4 text-lg font-bold text-white">Métricas Generales</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">Productos Activos</p>
              <Package className="h-4 w-4 text-bedoya-gold" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.totalProducts || 0}</p>
          </div>

          <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">Total Pedidos</p>
              <ShoppingBag className="h-4 w-4 text-bedoya-gold" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.totalOrders || 0}</p>
          </div>

          <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">Créditos Activos</p>
              <CreditCard className="h-4 w-4 text-bedoya-gold" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.activeCredits || 0}</p>
          </div>

          <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-white/60">Pendientes de Pago</p>
              <Clock className="h-4 w-4 text-bedoya-gold" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{metrics?.pendingOrders || 0}</p>
          </div>
        </div>
      </div>

      {/* Accesos Rápidos */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">Accesos Rápidos</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/admin/productos"
            className="group rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6 transition hover:border-bedoya-gold/40 hover:shadow-xl"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bedoya-gold to-bedoya-navy text-white shadow-lg">
              <Package className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-bedoya-gold transition">
              Gestionar productos
            </p>
          </Link>

          <Link
            href="/admin/pedidos"
            className="group rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6 transition hover:border-bedoya-gold/40 hover:shadow-xl"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bedoya-gold to-bedoya-navy text-white shadow-lg">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-bedoya-gold transition">
              Ver pedidos
            </p>
          </Link>

          <Link
            href="/admin/semaforo"
            className="group rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6 transition hover:border-bedoya-gold/40 hover:shadow-xl"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bedoya-gold to-bedoya-navy text-white shadow-lg">
              <Bell className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-bedoya-gold transition">
              Semáforo de pagos
            </p>
          </Link>

          <Link
            href="/admin/categorias"
            className="group rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6 transition hover:border-bedoya-gold/40 hover:shadow-xl"
          >
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-bedoya-gold to-bedoya-navy text-white shadow-lg">
              <TrendingUp className="h-5 w-5" />
            </div>
            <p className="mt-4 text-sm font-semibold text-white group-hover:text-bedoya-gold transition">
              Gestionar categorías
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}