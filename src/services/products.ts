import { collection, getDocs, query, where, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Product } from "@/lib/types";

/**
 * Obtiene todos los productos activos desde Firestore.
 * Filtra en memoria para evitar requerir índice compuesto.
 */
export async function getActiveProducts(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, "products"));

    return snapshot.docs
      .map((doc) => {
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
      })
      .filter((p) => p.isActive === true);
  } catch (error) {
    console.error("[products] Error al obtener productos:", error);
    return [];
  }
}

/**
 * Obtiene productos filtrados por categoría.
 * Filtra en memoria para evitar requerir índice compuesto.
 */
export async function getProductsByCategory(categoryId: string): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, "products"));

    return snapshot.docs
      .map((doc) => {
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
      })
      .filter((p) => p.isActive === true && p.categoryId === categoryId);
  } catch (error) {
    console.error("[products] Error al obtener productos por categoría:", error);
    return [];
  }
}

/**
 * Obtiene un producto por su slug.
 * Filtra en memoria para evitar requerir índice compuesto.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const snapshot = await getDocs(collection(db, "products"));

    const products = snapshot.docs
      .map((doc) => {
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
      })
      .filter((p) => p.isActive === true && p.slug === slug);

    return products.length > 0 ? products[0] : null;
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

/**
 * Obtiene solo los productos destacados (isFeatured === true).
 * Filtra en memoria para evitar requerir índice compuesto.
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const snapshot = await getDocs(collection(db, "products"));

    return snapshot.docs
      .map((doc) => {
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
      })
      .filter((p) => p.isActive === true && p.isFeatured === true);
  } catch (error) {
    console.error("[products] Error al obtener productos destacados:", error);
    return [];
  }
}