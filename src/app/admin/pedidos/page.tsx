"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Loader2,
  ArrowLeft,
  User,
  Phone,
  MapPin,
  CreditCard,
  Package,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { getOrderById } from "@/services/admin/orders";
import { getCreditById } from "@/services/credits";
import type { Order, Credit } from "@/lib/types";
import { formatCOP } from "@/lib/utils/format";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_payment: { label: "Pendiente de Pago", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30" },
  paid: { label: "Pagado", color: "bg-green-500/10 text-green-400 border-green-500/30" },
  processing: { label: "En Proceso", color: "bg-blue-500/10 text-blue-400 border-blue-500/30" },
  shipped: { label: "Enviado", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
  delivered: { label: "Entregado", color: "bg-bedoya-gold/10 text-bedoya-gold border-bedoya-gold/30" },
  cancelled: { label: "Cancelado", color: "bg-red-500/10 text-red-400 border-red-500/30" },
};

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  cash: "Contado",
  credit: "Crédito",
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [credit, setCredit] = useState<Credit | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const orderData = await getOrderById(orderId);
        if (!orderData) {
          if (isMounted) {
            alert("Pedido no encontrado");
            router.push("/admin/pedidos");
          }
          return;
        }

        if (isMounted) {
          setOrder(orderData);

          // Si es un pedido a crédito, cargar los detalles del crédito
          if (orderData.paymentType === "credit" && orderData.creditId) {
            const creditData = await getCreditById(orderData.creditId);
            if (isMounted) setCredit(creditData);
          }
        }
      } catch (error: unknown) {
        console.error("[admin/order-detail] Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadData();
    return () => { isMounted = false; };
  }, [orderId, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-bedoya-gold" />
        <p className="ml-3 text-sm text-white/60">Cargando pedido...</p>
      </div>
    );
  }

  if (!order) return null;

  const statusInfo = STATUS_LABELS[order.status] || STATUS_LABELS.pending_payment;

  return (
    <div>
      {/* Encabezado */}
      <div className="mb-6 flex items-center gap-4">
        <Link
          href="/admin/pedidos"
          className="inline-flex items-center gap-2 rounded-lg border border-bedoya-gold/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-bedoya-gold/10"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a pedidos
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">
            Pedido #{order.id.slice(-6).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {new Date(order.createdAt).toLocaleString("es-CO")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Información del Cliente */}
        <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
            <User className="h-5 w-5 text-bedoya-gold" /> Cliente
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-white/50">Nombre</p>
              <p className="font-semibold text-white">{order.shippingAddress.fullName}</p>
            </div>
            <div>
              <p className="text-xs text-white/50">Teléfono</p>
              <p className="flex items-center gap-2 text-white">
                <Phone className="h-3.5 w-3.5 text-bedoya-gold" />
                {order.shippingAddress.phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-white/50">Dirección</p>
              <p className="flex items-start gap-2 text-white">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bedoya-gold" />
                {order.shippingAddress.address}
                {order.shippingAddress.addressDetail && `, ${order.shippingAddress.addressDetail}`}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.department}
              </p>
            </div>
          </div>
        </div>

        {/* Estado y Tipo de Pago */}
        <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
            <CreditCard className="h-5 w-5 text-bedoya-gold" /> Pago
          </h2>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-white/50">Tipo de Pago</p>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${statusInfo.color} border`}>
                {PAYMENT_TYPE_LABELS[order.paymentType] || order.paymentType}
              </span>
            </div>
            <div>
              <p className="text-xs text-white/50">Estado</p>
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${statusInfo.color} border`}>
                {order.status === "pending_payment" && <Clock className="h-3 w-3" />}
                {order.status === "paid" && <CheckCircle2 className="h-3 w-3" />}
                {order.status === "cancelled" && <AlertTriangle className="h-3 w-3" />}
                {statusInfo.label}
              </span>
            </div>
            <div>
              <p className="text-xs text-white/50">Método de Pago</p>
              <p className="text-white">{order.paymentMethod || "N/A"}</p>
            </div>
            {order.paymentReference && (
              <div>
                <p className="text-xs text-white/50">Referencia</p>
                <p className="text-white">{order.paymentReference}</p>
              </div>
            )}
            {order.initialPayment !== undefined && order.initialPayment > 0 && (
              <div>
                <p className="text-xs text-white/50">Abono Inicial</p>
                <p className="font-bold text-bedoya-gold">{formatCOP(order.initialPayment)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Resumen Financiero */}
        <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
            <Package className="h-5 w-5 text-bedoya-gold" /> Resumen
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/60">Subtotal</span>
              <span className="text-white">{formatCOP(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Envío</span>
              <span className="text-white">{formatCOP(order.shippingCost)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-white/60">Descuento</span>
                <span className="text-red-400">-{formatCOP(order.discount)}</span>
              </div>
            )}
            <div className="border-t border-bedoya-gold/10 pt-2">
              <div className="flex justify-between text-base font-bold">
                <span className="text-white">Total</span>
                <span className="text-bedoya-gold">{formatCOP(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Productos */}
      <div className="mt-6 rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
          <Package className="h-5 w-5 text-bedoya-gold" /> Productos ({order.items.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-bedoya-gold/10">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Producto</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Cantidad</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Precio Unit.</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bedoya-gold/10">
              {order.items.map((item, index) => (
                <tr key={index} className="text-sm">
                  <td className="px-4 py-3 text-white">{item.name}</td>
                  <td className="px-4 py-3 text-right text-white">{item.quantity}</td>
                  <td className="px-4 py-3 text-right text-white">{formatCOP(item.price)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-bedoya-gold">
                    {formatCOP(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detalles del Crédito (si aplica) */}
      {credit && (
        <div className="mt-6 rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
            <CreditCard className="h-5 w-5 text-bedoya-gold" /> Detalles del Crédito
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-bedoya-gold/10 bg-bedoya-navy/40 p-4">
              <p className="text-xs text-white/50">Saldo Pendiente</p>
              <p className="mt-1 text-xl font-bold text-bedoya-gold">{formatCOP(credit.remainingBalance)}</p>
            </div>
            <div className="rounded-xl border border-bedoya-gold/10 bg-bedoya-navy/40 p-4">
              <p className="text-xs text-white/50">Valor Cuota</p>
              <p className="mt-1 text-xl font-bold text-white">{formatCOP(credit.installmentValue)}</p>
            </div>
            <div className="rounded-xl border border-bedoya-gold/10 bg-bedoya-navy/40 p-4">
              <p className="text-xs text-white/50">Cuotas</p>
              <p className="mt-1 text-xl font-bold text-white">{credit.numberOfInstallments}</p>
            </div>
            <div className="rounded-xl border border-bedoya-gold/10 bg-bedoya-navy/40 p-4">
              <p className="text-xs text-white/50">Frecuencia</p>
              <p className="mt-1 text-xl font-bold text-white capitalize">
                {credit.frequency === "biweekly" ? "Quincenal" : 
                 credit.frequency === "daily" ? "Diario" :
                 credit.frequency === "weekly" ? "Semanal" : "Mensual"}
              </p>
            </div>
          </div>

          {/* Tabla de Cuotas */}
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-white">Cuotas</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-bedoya-gold/10">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-white/60">#</th>
                    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Vencimiento</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Valor</th>
                    <th className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-white/60">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bedoya-gold/10">
                  {credit.installments.map((inst) => (
                    <tr key={inst.number} className="text-sm">
                      <td className="px-4 py-2 text-white">{inst.number}</td>
                      <td className="px-4 py-2 text-white">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-bedoya-gold" />
                          {new Date(inst.dueDate).toLocaleDateString("es-CO")}
                        </div>
                      </td>
                      <td className="px-4 py-2 text-right text-white">{formatCOP(inst.amount)}</td>
                      <td className="px-4 py-2 text-center">
                        {inst.paid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-bold text-green-400">
                            <CheckCircle2 className="h-3 w-3" /> Pagada
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs font-bold text-yellow-400">
                            <Clock className="h-3 w-3" /> Pendiente
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}