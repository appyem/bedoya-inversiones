"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createProduct } from "@/services/admin/products";
import { getActiveCategories } from "@/services/categories";
import type { Category } from "@/lib/types";
import { Upload, X, Loader2 } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  categoryId: z.string().min(1, "Seleccione una categoría"),
  price: z.coerce.number().positive("El precio debe ser mayor a cero"),
  promotionalPrice: z.coerce.number().optional(),
  sku: z.string().min(1, "El SKU es obligatorio"),
  stock: z.coerce.number().int().nonnegative("El stock no puede ser negativo"),
  images: z.array(z.string()).min(1, "Agregue al menos una imagen"),
  allowsCustomization: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function NewProductPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      allowsCustomization: false,
      images: [],
    },
  });

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getActiveCategories();
        setCategories(data);
      } catch (error) {
        console.error("[new-product] Error al cargar categorías:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadCategories();
  }, []);

  const onSubmit = async (data: ProductFormValues) => {
    setIsSubmitting(true);
    try {
      await createProduct({
        ...data,
        images: imageUrls,
        isActive: true,
      });
      router.push("/admin/productos");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error al crear producto";
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-bedoya-gold" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-white">Nuevo Producto</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-6">
        {/* Nombre */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Nombre del producto</label>
          <input {...register("name")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
        </div>

        {/* Descripción */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Descripción</label>
          <textarea {...register("description")} rows={3} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          {errors.description && <p className="mt-1 text-xs text-red-400">{errors.description.message}</p>}
        </div>

        {/* Categoría */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-white">Categoría</label>
          <select {...register("categoryId")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none">
            <option value="">Seleccione una categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="mt-1 text-xs text-red-400">{errors.categoryId.message}</p>}
        </div>

        {/* Precio y Precio Promocional */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Precio (COP)</label>
            <input type="number" {...register("price")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
            {errors.price && <p className="mt-1 text-xs text-red-400">{errors.price.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Precio promocional (opcional)</label>
            <input type="number" {...register("promotionalPrice")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
          </div>
        </div>

        {/* SKU y Stock */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">SKU</label>
            <input {...register("sku")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
            {errors.sku && <p className="mt-1 text-xs text-red-400">{errors.sku.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-white">Stock</label>
            <input type="number" {...register("stock")} className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none" />
            {errors.stock && <p className="mt-1 text-xs text-red-400">{errors.stock.message}</p>}
          </div>
        </div>

        {/* Imágenes (placeholder - implementar upload real posteriormente) */}
        <div>
          <label className="mb-1 block text-sm font-semibold text-white">URLs de imágenes (separadas por coma)</label>
          <input
            placeholder="https://ejemplo.com/img1.jpg, https://ejemplo.com/img2.jpg"
            onChange={(e) => {
              const urls = e.target.value.split(",").map(u => u.trim()).filter(Boolean);
              setImageUrls(urls);
              setValue("images", urls);
            }}
            className="w-full rounded-lg border border-bedoya-gold/20 bg-bedoya-navy px-4 py-2 text-white focus:border-bedoya-gold focus:outline-none"
          />
          {errors.images && <p className="mt-1 text-xs text-red-400">{errors.images.message}</p>}
          {imageUrls.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {imageUrls.map((url, i) => (
                <div key={i} className="relative h-16 w-16 overflow-hidden rounded-lg border border-bedoya-gold/20">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => {
                    const newUrls = imageUrls.filter((_, idx) => idx !== i);
                    setImageUrls(newUrls);
                    setValue("images", newUrls);
                  }} className="absolute right-0 top-0 bg-red-500 p-0.5 text-white"><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Personalización */}
        <div className="flex items-center gap-2">
          <input type="checkbox" id="customization" {...register("allowsCustomization")} className="h-4 w-4 accent-bedoya-gold" />
          <label htmlFor="customization" className="text-sm text-white">Permite personalización</label>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-4">
          <button type="submit" disabled={isSubmitting} className="btn-primary disabled:opacity-50">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear producto"}
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancelar</button>
        </div>
      </form>
    </div>
  );
}