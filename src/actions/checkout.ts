"use server";

import { collection, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { initializeApp, getApps, cert, getApps as getAdminApps } from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import type { CartItem, ClientData, InstallmentFrequency } from "@/lib/types";
import { createCredit } from "@/services/credits";

function getAdminApp() {
  if (getAdminApps().length === 0) {
    return initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  }
  return getAdminApps()[0];
}

interface ValidatedItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
}

export async function createCashOrder(data: {
  fullName: string;
  phone: string;
  idNumber: string;
  address: string;
  department?: string;
  city?: string;
  paymentMethod: string;
  items: CartItem[];
  guestEmail?: string;
}) {
  try {
    if (!data.items || data.items.length === 0) {
      return { success: false, error: "El carrito está vacío." };
    }

    const validatedItems: ValidatedItem[] = [];
    let calculatedSubtotal = 0;

    for (const cartItem of data.items) {
      const productRef = doc(db, "products", cartItem.productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return { success: false, error: `Producto no encontrado: ${cartItem.name}` };
      }

      const product = productSnap.data();

      if (!product.isActive) {
        return { success: false, error: `Producto no disponible: ${product.name}` };
      }

      if (product.stock > 0 && cartItem.quantity > product.stock) {
        return { success: false, error: `Stock insuficiente para ${product.name}. Solo hay ${product.stock} unidades.` };
      }

      const finalPrice = product.promotionalPrice && product.promotionalPrice > 0
        ? product.promotionalPrice
        : product.price;

      validatedItems.push({
        productId: cartItem.productId,
        name: product.name,
        sku: product.sku || "",
        price: finalPrice,
        quantity: cartItem.quantity,
        image: product.images?.[0] || "",
      });

      calculatedSubtotal += finalPrice * cartItem.quantity;
    }

    const orderData = {
      userId: "guest",
      guestEmail: data.guestEmail || "",
      items: validatedItems,
      subtotal: calculatedSubtotal,
      shippingCost: 0,
      discount: 0,
      total: calculatedSubtotal,
      currency: "COP" as const,
      shippingAddress: {
        fullName: data.fullName,
        phone: data.phone,
        department: data.department || "N/A",
        city: data.city || "N/A",
        address: data.address,
        addressDetail: "",
      },
      status: "pending_payment" as const,
      paymentType: "cash" as const,
      paymentStatus: "pending" as const,
      paymentMethod: data.paymentMethod,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "orders"), orderData);

    try {
      const adminApp = getAdminApp();
      const adminDb = getAdminFirestore(adminApp);

      for (const item of validatedItems) {
        const productRef = adminDb.doc(`products/${item.productId}`);
        
        await adminDb.runTransaction(async (transaction) => {
          const freshSnap = await transaction.get(productRef);
          const data = freshSnap.exists ? freshSnap.data() : null;
          if (data && typeof data.stock === "number" && data.stock > 0) {
            const newStock = Math.max(0, data.stock - item.quantity);
            transaction.update(productRef, { stock: newStock });
          }
        });
      }
      
      console.log('[checkout] Stock reducido exitosamente para pedido:', docRef.id);
    } catch (stockError) {
      console.error('[checkout] Error al reducir stock (no bloqueante):', stockError);
      console.error('[checkout] Pedido creado pero stock no actualizado. OrderId:', docRef.id);
    }

    return { 
      success: true, 
      orderId: docRef.id,
      phone: data.phone,
      items: validatedItems,
      fullName: data.fullName,
      total: calculatedSubtotal
    };
  } catch (error: unknown) {
    console.error("[actions/checkout] Error al crear pedido de contado:", error);
    return { success: false, error: "No se pudo procesar el pedido. Intenta de nuevo." };
  }
}

export async function createCreditOrder(data: {
  fullName: string;
  phone: string;
  idNumber: string;
  address: string;
  department?: string;
  city?: string;
  items: CartItem[];
  initialPayment: number;
  numberOfInstallments: number;
  frequency: InstallmentFrequency;
}) {
  try {
    if (!data.items || data.items.length === 0) {
      return { success: false, error: "El carrito está vacío." };
    }

    const validatedItems: ValidatedItem[] = [];
    let calculatedSubtotal = 0;
    const creditProducts = [];

    for (const cartItem of data.items) {
      const productRef = doc(db, "products", cartItem.productId);
      const productSnap = await getDoc(productRef);

      if (!productSnap.exists()) {
        return { success: false, error: `Producto no encontrado: ${cartItem.name}` };
      }

      const product = productSnap.data();

      if (!product.isActive) {
        return { success: false, error: `Producto no disponible: ${product.name}` };
      }

      if (product.stock > 0 && cartItem.quantity > product.stock) {
        return { success: false, error: `Stock insuficiente para ${product.name}. Solo hay ${product.stock} unidades.` };
      }

      const finalPrice = product.promotionalPrice && product.promotionalPrice > 0
        ? product.promotionalPrice
        : product.price;

      validatedItems.push({
        productId: cartItem.productId,
        name: product.name,
        sku: product.sku || "",
        price: finalPrice,
        quantity: cartItem.quantity,
        image: product.images?.[0] || "",
      });

      calculatedSubtotal += finalPrice * cartItem.quantity;

      creditProducts.push({
        productId: cartItem.productId,
        name: product.name,
        quantity: cartItem.quantity,
        unitPrice: finalPrice,
        subtotal: finalPrice * cartItem.quantity,
      });
    }

    if (data.initialPayment >= calculatedSubtotal) {
      return { success: false, error: "El abono inicial debe ser menor al total del pedido." };
    }

    if (data.initialPayment <= 0) {
      return { success: false, error: "Debe haber un abono inicial mayor a cero." };
    }

    const orderData = {
      userId: "guest",
      items: validatedItems,
      subtotal: calculatedSubtotal,
      shippingCost: 0,
      discount: 0,
      total: calculatedSubtotal,
      currency: "COP" as const,
      shippingAddress: {
        fullName: data.fullName,
        phone: data.phone,
        department: data.department || "N/A",
        city: data.city || "N/A",
        address: data.address,
        addressDetail: "",
      },
      status: "paid" as const,
      paymentType: "credit" as const,
      paymentStatus: "approved" as const,
      paymentMethod: "credit",
      initialPayment: data.initialPayment,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const orderDocRef = await addDoc(collection(db, "orders"), orderData);

    const clientData: ClientData = {
      fullName: data.fullName,
      phone: data.phone,
      idNumber: data.idNumber,
      address: data.address,
      department: data.department,
      city: data.city,
    };

    const creditId = await createCredit({
      orderId: orderDocRef.id,
      client: clientData,
      products: creditProducts,
      totalAmount: calculatedSubtotal,
      initialPayment: data.initialPayment,
      numberOfInstallments: data.numberOfInstallments,
      frequency: data.frequency,
    });

    const { updateDoc } = await import("firebase/firestore");
    await updateDoc(doc(db, "orders", orderDocRef.id), {
      creditId,
      updatedAt: serverTimestamp(),
    });

    try {
      const adminApp = getAdminApp();
      const adminDb = getAdminFirestore(adminApp);

      for (const item of validatedItems) {
        const productRef = adminDb.doc(`products/${item.productId}`);
        
        await adminDb.runTransaction(async (transaction) => {
          const freshSnap = await transaction.get(productRef);
          const data = freshSnap.exists ? freshSnap.data() : null;
          if (data && typeof data.stock === "number" && data.stock > 0) {
            const newStock = Math.max(0, data.stock - item.quantity);
            transaction.update(productRef, { stock: newStock });
          }
        });
      }
      
      console.log('[checkout] Stock reducido exitosamente para crédito:', creditId);
    } catch (stockError) {
      console.error('[checkout] Error al reducir stock (no bloqueante):', stockError);
      console.error('[checkout] Crédito creado pero stock no actualizado. CreditId:', creditId);
    }

    return { 
      success: true, 
      orderId: orderDocRef.id,
      creditId,
      phone: data.phone,
      items: validatedItems,
      fullName: data.fullName,
      total: calculatedSubtotal,
      initialPayment: data.initialPayment,
      remainingBalance: calculatedSubtotal - data.initialPayment,
      numberOfInstallments: data.numberOfInstallments,
      installmentValue: Math.round((calculatedSubtotal - data.initialPayment) / data.numberOfInstallments),
      frequency: data.frequency,
    };
  } catch (error: unknown) {
    console.error("[actions/checkout] Error al crear pedido a crédito:", error);
    return { success: false, error: "No se pudo procesar el crédito. Intenta de nuevo." };
  }
}