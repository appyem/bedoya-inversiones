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
import { Loader2, CreditCard, Banknote } from "lucide-react";

const WHATSAPP_NUMBER = "573234574421";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, getSubtotal } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentType, setPaymentType] = useState<"cash" | "credit">("cash");

  // ✅ FIX: Asegurar que subtotal siempre sea número
  const subtotal = getSubtotal() || 0;
  const shippingCost = 0;
  const total = subtotal + shippingCost;

  const { register, handleSubmit, formState: { errors }, watch } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const onSubmit = async (data: CheckoutFormData) => {
    if (items.length === 0) {
      alert("El carrito está vacío.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createCashOrder({
        ...data,
        items,
        paymentMethod: data.paymentMethod || "Efectivo",
      });

      if (!result.success) {
        alert(result.error);
        return;
      }

      // ✅ FIX: Verificar que orderId exista antes de usar slice
      const orderIdDisplay = result.orderId 
        ? result.orderId.slice(-6).toUpperCase() 
        : "N/A";

      // Enviar confirmación por WhatsApp nativo
      const message = `Hola Inversiones Bedoya 👋\n\nNuevo pedido de contado:\nCliente: ${data.fullName}\nTeléfono: ${data.phone}\nTotal: ${formatCOP(result.total || 0)}\nMétodo: ${data.paymentMethod}\n\nPor favor confirmar disponibilidad.`;
      const url = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;
      window.open(url, "_blank");

      clearCart();
      alert(`✅ Pedido #${orderIdDisplay} creado exitosamente.\n\nSe abrirá WhatsApp para enviar los detalles del pedido.`);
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

        {/* Resumen */}
        <div className="border-t border-bedoya-gold/10 pt-4">
          <div className="flex justify-between text-sm text-white/60">
            <span>Subtotal ({items.length} productos)</span>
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

        <button type="submit" disabled={isSubmitting || paymentType === "credit"} className="btn-primary w-full disabled:opacity-50">
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar pedido"}
        </button>
      </form>
    </div>
  );
}