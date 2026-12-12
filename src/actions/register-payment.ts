"use server";

import { registerPayment } from "@/services/payments";

/**
 * Registra un abono/pago de cuota desde el frontend.
 */
export async function registerPaymentAction(data: {
  creditId: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
}) {
  try {
    // Validaciones básicas
    if (!data.creditId) {
      return { success: false, error: "ID del crédito requerido." };
    }

    if (data.amount <= 0) {
      return { success: false, error: "El monto del pago debe ser mayor a cero." };
    }

    if (!data.clientId || !data.clientName || !data.clientPhone) {
      return { success: false, error: "Datos del cliente incompletos." };
    }

    const paymentId = await registerPayment({
      creditId: data.creditId,
      clientId: data.clientId,
      clientName: data.clientName,
      clientPhone: data.clientPhone,
      amount: data.amount,
      paymentMethod: data.paymentMethod,
      reference: data.reference,
      notes: data.notes,
    });

    return {
      success: true,
      paymentId,
      message: "Pago registrado exitosamente.",
    };
  } catch (error: unknown) {
    console.error("[actions/register-payment] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "No se pudo registrar el pago.";
    return { success: false, error: errorMessage };
  }
}