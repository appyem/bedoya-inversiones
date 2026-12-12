import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Product } from "@/lib/types";

/**
 * Obtiene todos los productos activos desde Firestore.
 * Ya no usa seed data; si está vacío retorna array vacío.
 */
export async function getActiveProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, "products"),
      where("isActive", "==", true)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      
      // Forzar conversión explícita a número nativo JS
      const price = Number(data.price) || 0;
      const promotionalPrice = data.promotionalPrice !== undefined && data.promotionalPrice !== null 
        ? Number(data.promotionalPrice) 
        : undefined;

      return {
        id: doc.id,
        ...data,
        price,
        promotionalPrice,
        stock: Number(data.stock) || 0,
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
        updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
      } as Product;
    });
  } catch (error) {
    console.error("[products] Error al obtener productos:", error);
    return [];
  }
}

/**
 * Obtiene productos filtrados por categoría.
 */
export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  try {
    const q = query(
      collection(db, "products"),
      where("isActive", "==", true),
      where("categoryId", "==", categoryId)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      
      const price = Number(data.price) || 0;
      const promotionalPrice = data.promotionalPrice !== undefined && data.promotionalPrice !== null 
        ? Number(data.promotionalPrice) 
        : undefined;

      return {
        id: doc.id,
        ...data,
        price,
        promotionalPrice,
        stock: Number(data.stock) || 0,
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
        updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
      } as Product;
    });
  } catch (error) {
    console.error("[products] Error al obtener productos por categoría:", error);
    return [];
  }
}

/**
 * Obtiene un producto por su slug.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const q = query(
      collection(db, "products"),
      where("slug", "==", slug),
      where("isActive", "==", true)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const docSnap = snapshot.docs[0];
    const data = docSnap.data();
    
    const price = Number(data.price) || 0;
    const promotionalPrice = data.promotionalPrice !== undefined && data.promotionalPrice !== null 
      ? Number(data.promotionalPrice) 
      : undefined;

    return {
      id: docSnap.id,
      ...data,
      price,
      promotionalPrice,
      stock: Number(data.stock) || 0,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
      updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    } as Product;
  } catch (error) {
    console.error("[products] Error al obtener producto por slug:", error);
    return null;
  }
}

/**
 * Obtiene un producto por su ID.
 */
export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const docRef = doc(db, "products", productId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    
    const price = Number(data.price) || 0;
    const promotionalPrice = data.promotionalPrice !== undefined && data.promotionalPrice !== null 
      ? Number(data.promotionalPrice) 
      : undefined;

    return {
      id: docSnap.id,
      ...data,
      price,
      promotionalPrice,
      stock: Number(data.stock) || 0,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
      updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    } as Product;
  } catch (error) {
    console.error("[products] Error al obtener producto por ID:", error);
    return null;
  }
}