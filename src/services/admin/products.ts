import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  deleteField,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Product } from "@/lib/types";
import { slugify } from "@/lib/utils/format";

async function generateUniqueSlug(name: string, excludeId?: string): Promise<string> {
  const baseSlug = slugify(name);
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const q = query(collection(db, "products"), where("slug", "==", slug));
    const snapshot = await getDocs(q);

    if (snapshot.empty || (snapshot.docs.length === 1 && snapshot.docs[0].id === excludeId)) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

export async function createProduct(
  productData: Omit<Product, "id" | "slug" | "createdAt" | "updatedAt">
): Promise<string> {
  try {
    const slug = await generateUniqueSlug(productData.name);

    const dataToSave: any = {
      name: productData.name,
      description: productData.description,
      categoryId: productData.categoryId,
      price: productData.price,
      stock: productData.stock,
      sku: productData.sku,
      images: productData.images,
      isActive: productData.isActive,
      allowsCustomization: productData.allowsCustomization,
      isFeatured: productData.isFeatured ?? false, // ✅ NUEVO: guardar campo destacado
      slug,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // Solo agregar promotionalPrice si existe y es mayor a 0
    if (productData.promotionalPrice !== undefined && productData.promotionalPrice > 0) {
      dataToSave.promotionalPrice = productData.promotionalPrice;
    }

    // Solo agregar customizationOptions si permite personalización
    if (productData.allowsCustomization && productData.customizationOptions) {
      dataToSave.customizationOptions = productData.customizationOptions;
    }

    const docRef = await addDoc(collection(db, "products"), dataToSave);
    return docRef.id;
  } catch (error: unknown) {
    console.error("[admin/products] Error al crear producto:", error);
    throw new Error("No se pudo crear el producto. Intenta de nuevo.");
  }
}

export async function updateProduct(
  productId: string,
  productData: Omit<Partial<Omit<Product, "id" | "createdAt" | "updatedAt">>, "promotionalPrice"> & {
    promotionalPrice?: number | null;
  }
): Promise<void> {
  try {
    const updateData: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };

    if (productData.name !== undefined) updateData.name = productData.name;
    if (productData.description !== undefined) updateData.description = productData.description;
    if (productData.categoryId !== undefined) updateData.categoryId = productData.categoryId;
    if (productData.price !== undefined) updateData.price = productData.price;
    if (productData.stock !== undefined) updateData.stock = productData.stock;
    if (productData.sku !== undefined) updateData.sku = productData.sku;
    if (productData.images !== undefined) updateData.images = productData.images;
    if (productData.isActive !== undefined) updateData.isActive = productData.isActive;
    if (productData.allowsCustomization !== undefined) updateData.allowsCustomization = productData.allowsCustomization;
    if (productData.isFeatured !== undefined) updateData.isFeatured = productData.isFeatured; // ✅ NUEVO: actualizar campo destacado

    // Manejo especial de promotionalPrice
    if (productData.promotionalPrice === null) {
      updateData.promotionalPrice = deleteField();
    } else if (productData.promotionalPrice !== undefined && productData.promotionalPrice > 0) {
      updateData.promotionalPrice = productData.promotionalPrice;
    } else if (productData.promotionalPrice === 0) {
      updateData.promotionalPrice = deleteField();
    }

    // Manejo especial de customizationOptions
    if (productData.customizationOptions === undefined) {
      updateData.customizationOptions = deleteField();
    } else if (productData.customizationOptions) {
      updateData.customizationOptions = productData.customizationOptions;
    }

    // Regenerar slug si cambia el nombre
    if (productData.name) {
      const newSlug = await generateUniqueSlug(productData.name, productId);
      updateData.slug = newSlug;
    }

    await updateDoc(doc(db, "products", productId), updateData);
  } catch (error: unknown) {
    console.error("[admin/products] Error al actualizar producto:", error);
    throw new Error("No se pudo actualizar el producto. Intenta de nuevo.");
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, "products", productId));
  } catch (error: unknown) {
    console.error("[admin/products] Error al eliminar producto:", error);
    throw new Error("No se pudo eliminar el producto. Intenta de nuevo.");
  }
}

export async function getAllProductsForAdmin(): Promise<Product[]> {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
        updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
      } as Product;
    });
  } catch (error: unknown) {
    console.error("[admin/products] Error al obtener productos:", error);
    return [];
  }
}

export async function getActiveProducts(): Promise<Product[]> {
  try {
    const q = query(
      collection(db, "products"),
      where("isActive", "==", true),
      orderBy("createdAt", "desc")
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate?.() ?? new Date(),
        updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
      } as Product;
    });
  } catch (error: unknown) {
    console.error("[admin/products] Error al obtener productos activos:", error);
    return [];
  }
}

export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const docRef = doc(db, "products", productId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
      updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    } as Product;
  } catch (error: unknown) {
    console.error("[admin/products] Error al obtener producto:", error);
    return null;
  }
}