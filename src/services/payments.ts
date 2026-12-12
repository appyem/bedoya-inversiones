import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Payment, Credit } from "@/lib/types";

/**
 * Registra un nuevo abono/pago y lo aplica a la cuota más próxima pendiente.
 */
export async function registerPayment(data: {
  creditId: string;
  clientId: string; // Cédula del cliente
  clientName: string;
  clientPhone: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
}): Promise<string> {
  try {
    // Obtener el crédito actual
    const creditRef = doc(db, "credits", data.creditId);
    const creditSnap = await import("firebase/firestore").then(m => m.getDoc(creditRef));
    
    if (!creditSnap.exists()) {
      throw new Error("Crédito no encontrado");
    }

    const creditData = creditSnap.data() as any;
    const installments = creditData.installments || [];

    // Buscar la primera cuota no pagada (la más próxima)
    const unpaidInstallmentIndex = installments.findIndex((inst: any) => !inst.paid);

    if (unpaidInstallmentIndex === -1) {
      throw new Error("Todas las cuotas ya están pagadas");
    }

    const installment = installments[unpaidInstallmentIndex];
    const now = new Date();

    // Registrar el pago
    const paymentData = {
      creditId: data.creditId,
      clientId: data.clientId,
      clientName: data.clientName,
      clientPhone: data.clientPhone,
      amount: data.amount,
      appliedToInstallment: installment.number,
      paymentMethod: data.paymentMethod,
      reference: data.reference || "",
      paidAt: now,
      notes: data.notes || "",
      createdAt: serverTimestamp(),
    };

    const paymentDocRef = await addDoc(collection(db, "payments"), paymentData);

    // Marcar la cuota como pagada
    installments[unpaidInstallmentIndex] = {
      ...installment,
      paid: true,
      paidAt: now,
      paymentId: paymentDocRef.id,
    };

    // Calcular nuevo saldo pendiente
    const remainingBalance = Math.max(0, creditData.remainingBalance - data.amount);

    // Determinar próxima fecha de pago
    let nextDueDate = null;
    for (let i = unpaidInstallmentIndex + 1; i < installments.length; i++) {
      if (!installments[i].paid) {
        nextDueDate = installments[i].dueDate;
        break;
      }
    }

    // Verificar si todas las cuotas están pagadas
    const allPaid = installments.every((inst: any) => inst.paid);
    const newStatus = allPaid ? "paid" : "active";

    // Actualizar el crédito
    await updateDoc(creditRef, {
      installments,
      remainingBalance,
      nextDueDate,
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    return paymentDocRef.id;
  } catch (error: unknown) {
    console.error("[payments] Error al registrar pago:", error);
    throw error instanceof Error ? error : new Error("No se pudo registrar el pago");
  }
}

/**
 * Obtiene todos los pagos ordenados por fecha (más recientes primero).
 */
export async function getAllPayments(): Promise<Payment[]> {
  try {
    const q = query(collection(db, "payments"), orderBy("paidAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        paidAt: data.paidAt?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Payment;
    });
  } catch (error: unknown) {
    console.error("[payments] Error al obtener pagos:", error);
    return [];
  }
}

/**
 * Obtiene los pagos de un crédito específico.
 */
export async function getPaymentsByCreditId(creditId: string): Promise<Payment[]> {
  try {
    const q = query(
      collection(db, "payments"),
      where("creditId", "==", creditId),
      orderBy("paidAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        paidAt: data.paidAt?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Payment;
    });
  } catch (error: unknown) {
    console.error("[payments] Error al obtener pagos del crédito:", error);
    return [];
  }
}

/**
 * Obtiene los pagos de un cliente por cédula/ID.
 */
export async function getPaymentsByClientId(idNumber: string): Promise<Payment[]> {
  try {
    const q = query(
      collection(db, "payments"),
      where("clientId", "==", idNumber),
      orderBy("paidAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        paidAt: data.paidAt?.toDate?.() ?? new Date(),
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
      } as Payment;
    });
  } catch (error: unknown) {
    console.error("[payments] Error al obtener pagos del cliente:", error);
    return [];
  }
}

/**
 * Obtiene un pago por su ID.
 */
export async function getPaymentById(paymentId: string): Promise<Payment | null> {
  try {
    const { getDoc: getFirestoreDoc, doc: firestoreDoc } = await import("firebase/firestore");
    const docRef = firestoreDoc(db, "payments", paymentId);
    const docSnap = await getFirestoreDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      paidAt: data.paidAt?.toDate?.() ?? new Date(),
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
    } as Payment;
  } catch (error: unknown) {
    console.error("[payments] Error al obtener pago:", error);
    return null;
  }
}