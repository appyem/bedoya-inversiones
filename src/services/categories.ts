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
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { Category } from "@/lib/types";
import { slugify } from "@/lib/utils/format";

/**
 * Crea una nueva categoría dinámica.
 */
export async function createCategory(data: {
  name: string;
  description?: string;
  icon?: string;
}): Promise<string> {
  try {
    const slug = slugify(data.name);

    // Verificar que no exista otra categoría con el mismo slug
    const q = query(collection(db, "categories"), where("slug", "==", slug));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      throw new Error(`Ya existe una categoría con el nombre "${data.name}". Usa otro nombre.`);
    }

    const categoryData = {
      name: data.name,
      slug,
      description: data.description || "",
      icon: data.icon || "",
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "categories"), categoryData);
    return docRef.id;
  } catch (error: unknown) {
    console.error("[categories] Error al crear categoría:", error);
    throw error instanceof Error ? error : new Error("No se pudo crear la categoría");
  }
}

/**
 * Actualiza una categoría existente.
 */
export async function updateCategory(
  categoryId: string,
  data: Partial<Omit<Category, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  try {
    const updateData: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };

    if (data.name !== undefined) {
      updateData.name = data.name;
      updateData.slug = slugify(data.name);
    }
    if (data.description !== undefined) updateData.description = data.description;
    if (data.icon !== undefined) updateData.icon = data.icon;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    await updateDoc(doc(db, "categories", categoryId), updateData);
  } catch (error: unknown) {
    console.error("[categories] Error al actualizar categoría:", error);
    throw error instanceof Error ? error : new Error("No se pudo actualizar la categoría");
  }
}

/**
 * Elimina una categoría (solo si no tiene productos asociados).
 */
export async function deleteCategory(categoryId: string): Promise<void> {
  try {
    // Verificar si hay productos usando esta categoría
    const q = query(
      collection(db, "products"),
      where("categoryId", "==", categoryId)
    );
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      throw new Error(
        `No se puede eliminar: hay ${snapshot.size} producto(s) asociado(s) a esta categoría.`
      );
    }

    await deleteDoc(doc(db, "categories", categoryId));
  } catch (error: unknown) {
    console.error("[categories] Error al eliminar categoría:", error);
    throw error instanceof Error ? error : new Error("No se pudo eliminar la categoría");
  }
}

/**
 * Obtiene todas las categorías activas ordenadas por nombre.
 * ✅ Filtra en memoria para evitar requerir índice compuesto en Firestore.
 */
export async function getActiveCategories(): Promise<Category[]> {
  try {
    // Consulta simple sin where + orderBy combinados
    const q = query(collection(db, "categories"), orderBy("name", "asc"));
    const snapshot = await getDocs(q);

    const allCategories = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() ?? new Date(),
      updatedAt: doc.data().updatedAt?.toDate?.() ?? new Date(),
    })) as Category[];

    // Filtrado en memoria
    return allCategories.filter((cat) => cat.isActive === true);
  } catch (error: unknown) {
    console.error("[categories] Error al obtener categorías:", error);
    return [];
  }
}

/**
 * Obtiene todas las categorías (activas e inactivas) para el admin.
 */
export async function getAllCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, "categories"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() ?? new Date(),
      updatedAt: doc.data().updatedAt?.toDate?.() ?? new Date(),
    })) as Category[];
  } catch (error: unknown) {
    console.error("[categories] Error al obtener todas las categorías:", error);
    return [];
  }
}

/**
 * Obtiene una categoría por su ID.
 */
export async function getCategoryById(categoryId: string): Promise<Category | null> {
  try {
    const docRef = doc(db, "categories", categoryId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
      updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    } as Category;
  } catch (error: unknown) {
    console.error("[categories] Error al obtener categoría:", error);
    return null;
  }
}

/**
 * Obtiene una categoría por su slug.
 * ✅ Filtra en memoria para evitar requerir índice compuesto en Firestore.
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    // Consulta simple por slug únicamente
    const q = query(
      collection(db, "categories"),
      where("slug", "==", slug)
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;

    const data = snapshot.docs[0].data();
    const category = {
      id: snapshot.docs[0].id,
      ...data,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
      updatedAt: data.updatedAt?.toDate?.() ?? new Date(),
    } as Category;

    // Filtrado en memoria
    return category.isActive === true ? category : null;
  } catch (error: unknown) {
    console.error("[categories] Error al obtener categoría por slug:", error);
    return null;
  }
}