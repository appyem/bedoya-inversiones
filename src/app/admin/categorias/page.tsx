"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { createCategory, getAllCategories, deleteCategory } from "@/services/categories";
import type { Category } from "@/lib/types";

const categorySchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("[admin/categorias] Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: CategoryFormValues) => {
    setIsSubmitting(true);
    try {
      await createCategory(data);
      reset();
      await loadCategories();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error al crear categoría";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar esta categoría?")) return;
    try {
      await deleteCategory(id);
      await loadCategories();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "No se puede eliminar: tiene productos asociados";
      alert(message);
    }
  };

  if (isLoading) {
    return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-bedoya-gold" /></div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-white">Gestionar Categorías</h1>

      {/* Formulario */}
      <form onSubmit={handleSubmit(onSubmit)} className="mb-8 rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Nombre *</label>
            <input {...register("name")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" placeholder="Ej: Juguetería" />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Descripción</label>
            <input {...register("description")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" placeholder="Opcional" />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full disabled:opacity-50">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-4 w-4" /> Agregar</>}
            </button>
          </div>
        </div>
      </form>

      {/* Lista */}
      <div className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60">
        {categories.length === 0 ? (
          <p className="p-6 text-center text-white/60">No hay categorías registradas</p>
        ) : (
          <table className="w-full">
            <thead className="border-b border-bedoya-gold/10">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-white/60">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-white/60">Descripción</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-white/60">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bedoya-gold/10">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-6 py-3 text-sm font-medium text-white">{cat.name}</td>
                  <td className="px-6 py-3 text-sm text-white/60">{cat.description || "-"}</td>
                  <td className="px-6 py-3 text-right">
                    <button onClick={() => handleDelete(cat.id)} className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}