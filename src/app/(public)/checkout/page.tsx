"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCartStore } from "@/stores/cartStore";
import { checkoutSchema, type CheckoutFormData } from "@/lib/validations/checkout";
import { formatCOP } from "@/lib/utils/format";
import { createCashOrder } from "@/actions/checkout";
import { Loader2, CreditCard, Banknote, MessageCircle } from "lucide-react";

// ============================================================
// ✅ NÚMERO DEL VENDEDOR - CAMBIAR AQUÍ CUANDO SE NECESITE
// Formato: código de país + número, sin espacios ni símbolos
// ============================================================
const VENDOR_WHATSAPP = "573234574421";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, getSubtotal } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentType, setPaymentType] = useState<"cash" | "credit">("cash");

  const subtotal = getSubtotal() || 0;
  const shippingCost = 0;
  const total = subtotal + shippingCost;

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  /**
   * Construye el mensaje completo del pedido para WhatsApp.
   */
  const buildWhatsAppMessage = (data: CheckoutFormData, orderId?: string) => {
    const itemsList = items
      .map((item, i) => {
        return `${i + 1}. ${item.name}\n   SKU: ${item.sku}\n   Cantidad: ${item.quantity}\n   Precio: ${formatCOP(item.price)}\n   Subtotal: ${formatCOP(item.price * item.quantity)}`;
      })
      .join("\n\n");

    return (
      `🛒 *NUEVO PEDIDO - INVERSIONES BEDOYA*\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `📋 *DATOS DEL CLIENTE*\n` +
      `• Nombre: ${data.fullName}\n` +
      `• Teléfono: ${data.phone}\n` +
      `• Cédula: ${data.idNumber}\n` +
      `• Dirección: ${data.address}\n` +
      `• Ciudad: ${data.city}, ${data.department}\n\n` +
      `📦 *PRODUCTOS*\n${itemsList}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `💰 *RESUMEN DE PAGO*\n` +
      `• Subtotal: ${formatCOP(subtotal)}\n` +
      `• Envío: ${formatCOP(shippingCost)}\n` +
      `• *TOTAL: ${formatCOP(total)}*\n\n` +
      `💳 *Forma de pago:* ${data.paymentMethod || "Efectivo"}\n` +
      (orderId ? `🔖 *Pedido #:* ${orderId}\n` : "") +
      `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `✅ Por favor confirmar:\n` +
      `1. Disponibilidad de los productos\n` +
      `2. Fecha y hora de entrega\n` +
      `3. Datos para el pago (${data.paymentMethod || "Efectivo"})\n\n` +
      `Quedo atento(a). ¡Gracias! 🙏`
    );
  };

  /**
   * Abre WhatsApp NATIVO con el mensaje del pedido.
   * Usa esquema whatsapp:// para forzar app nativa en móvil y desktop.
   */
  const openNativeWhatsApp = (message: string) => {
    const encodedMessage = encodeURIComponent(message);
    // ✅ Esquema URI nativo (abre la app instalada, no WhatsApp Web)
    const nativeUrl = `whatsapp://send?phone=${VENDOR_WHATSAPP}&text=${encodedMessage}`;
    // Fallback web por si no tiene la app instalada
    const webUrl = `https://wa.me/${VENDOR_WHATSAPP}?text=${encodedMessage}`;

    // Intenta abrir app nativa primero
    window.location.href = nativeUrl;

    // Si después de 1.5 segundos sigue en la página, abre web como fallback
    setTimeout(() => {
      // Solo abre web si el usuario no fue redirigido (app no instalada)
      if (document.visibilityState === "visible") {
        window.open(webUrl, "_blank");
      }
    }, 1500);
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      alert("El carrito está vacío.");
      return;
    }

    setIsSubmitting(true);

    try {
      // ✅ PASO 1: Construir el mensaje ANTES de crear la orden
      const message = buildWhatsAppMessage(data);

      // ✅ PASO 2: ABRIR WHATSAPP NATIVO INMEDIATAMENTE
      openNativeWhatsApp(message);

      // ✅ PASO 3: Crear la orden en la base de datos (en paralelo)
      let orderIdDisplay = "PENDIENTE";
      try {
        const result = await createCashOrder({
          ...data,
          items,
          paymentMethod: data.paymentMethod || "Efectivo",
        });

        if (result.success && result.orderId) {
          orderIdDisplay = result.orderId.slice(-6).toUpperCase();
        }
      } catch (dbError) {
        console.error("[checkout] Error creando orden en BD:", dbError);
        // El pedido ya se envió por WhatsApp, no bloqueamos al usuario
      }

      // ✅ PASO 4: Limpiar y redirigir
      clearCart();
      alert(
        `✅ Pedido enviado correctamente.\n\n` +
        `Se abrió WhatsApp con los detalles completos.\n` +
        `Número de pedido: #${orderIdDisplay}\n\n` +
        `El vendedor confirmará disponibilidad y entrega.`
      );
      router.push("/");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error al procesar el pedido";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <p className="text-lg font-semibold text-white">Tu carrito está vacío</p>
        <p className="mt-1 text-sm text-white/60">Agrega productos antes de continuar.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-bold text-white">Finalizar Compra</h1>

      {/* Tipo de Pago */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setPaymentType("cash")}
          className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-semibold transition ${
            paymentType === "cash"
              ? "border-bedoya-gold bg-bedoya-gold/10 text-bedoya-gold"
              : "border-bedoya-gold/20 text-white hover:bg-bedoya-gold/5"
          }`}
        >
          <Banknote className="h-5 w-5" /> Contado
        </button>
        <button
          type="button"
          onClick={() => setPaymentType("credit")}
          className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-semibold transition ${
            paymentType === "credit"
              ? "border-bedoya-gold bg-bedoya-gold/10 text-bedoya-gold"
              : "border-bedoya-gold/20 text-white hover:bg-bedoya-gold/5"
          }`}
        >
          <CreditCard className="h-5 w-5" /> Crédito
        </button>
      </div>

      {paymentType === "credit" && (
        <div className="mb-6 rounded-xl border border-bedoya-gold/20 bg-bedoya-gold/5 p-4 text-center">
          <p className="text-sm text-bedoya-gold">⚠️ El pago a crédito estará disponible próximamente. Por ahora selecciona "Contado".</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
        {/* Datos del Cliente */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Nombre completo</label>
          <input {...register("fullName")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Teléfono</label>
            <input {...register("phone")} placeholder="+57 300 123 4567" className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
            {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Cédula / ID</label>
            <input {...register("idNumber")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
            {errors.idNumber && <p className="mt-1 text-xs text-red-400">{errors.idNumber.message}</p>}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Dirección</label>
          <input {...register("address")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          {errors.address && <p className="mt-1 text-xs text-red-400">{errors.address.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Ciudad</label>
            <input {...register("city")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Departamento</label>
            <input {...register("department")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Método de pago</label>
          <select {...register("paymentMethod")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none">
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia bancaria</option>
            <option value="Nequi">Nequi</option>
            <option value="Daviplata">Daviplata</option>
          </select>
        </div>

        {/* Resumen del pedido */}
        <div className="rounded-xl border border-bedoya-gold/10 bg-bedoya-navy/40 p-4">
          <h3 className="mb-3 text-sm font-semibold text-bedoya-gold">Resumen del pedido</h3>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm text-white/80">
                <span>{item.name} × {item.quantity}</span>
                <span>{formatCOP(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 border-t border-bedoya-gold/10 pt-3">
            <div className="flex justify-between text-sm text-white/60">
              <span>Subtotal</span>
              <span>{formatCOP(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-white/60">
              <span>Envío</span>
              <span>{formatCOP(shippingCost)}</span>
            </div>
            <div className="mt-2 flex justify-between text-base font-bold text-bedoya-gold">
              <span>Total</span>
              <span>{formatCOP(total)}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || paymentType === "credit"}
          className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <MessageCircle className="h-4 w-4" />
              Confirmar pedido por WhatsApp
            </>
          )}
        </button>
      </form>
    </div>
  );
}