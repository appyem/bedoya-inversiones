"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createProduct } from "@/services/admin/products";
import { getActiveCategories } from "@/services/categories";
import type { Category } from "@/lib/types";
import { X, Loader2, ImagePlus } from "lucide-react";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isConverting, setIsConverting] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<ProductFormValues>({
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

  /**
   * Convierte un archivo a Base64 y lo agrega a la lista de imágenes.
   */
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsConverting(true);
    const newBase64Images: string[] = [];
    let processedCount = 0;

    Array.from(files).forEach((file) => {
      // Validar que sea imagen
      if (!file.type.startsWith("image/")) {
        processedCount++;
        return;
      }

      // Validar tamaño máximo (5MB para evitar saturar Firestore)
      if (file.size > 5 * 1024 * 1024) {
        alert(`La imagen "${file.name}" supera los 5MB y fue omitida.`);
        processedCount++;
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        newBase64Images.push(base64);
        processedCount++;

        // Cuando todas las imágenes se procesaron
        if (processedCount === files.length) {
          const updatedImages = [...imageUrls, ...newBase64Images];
          setImageUrls(updatedImages);
          // ✅ FIX: shouldValidate: false para no validar otros campos al subir imagen
          setValue("images", updatedImages, { shouldValidate: false });
          setIsConverting(false);

          // Resetear el input para permitir seleccionar la misma imagen nuevamente
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        }
      };
      reader.onerror = () => {
        processedCount++;
        console.error(`Error al convertir "${file.name}" a Base64`);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const newUrls = imageUrls.filter((_, idx) => idx !== index);
    setImageUrls(newUrls);
    // ✅ FIX: shouldValidate: false para no validar otros campos al eliminar imagen
    setValue("images", newUrls, { shouldValidate: false });
  };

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

        {/* ✅ IMÁGENES EN BASE64 */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-white">Imágenes del producto</label>
          
          {/* Input oculto de tipo file */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageSelect}
            className="hidden"
          />

          {/* Botón visible para seleccionar archivos */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isConverting}
            className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-bedoya-gold/30 bg-bedoya-navy/40 px-4 py-6 text-sm font-medium text-bedoya-gold transition hover:border-bedoya-gold hover:bg-bedoya-gold/5 disabled:opacity-50"
          >
            {isConverting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Convirtiendo imágenes...
              </>
            ) : (
              <>
                <ImagePlus className="h-5 w-5" />
                Seleccionar imágenes desde mi dispositivo
              </>
            )}
          </button>

          <p className="mt-1 text-xs text-white/40">Formatos: JPG, PNG, WEBP. Máximo 5MB por imagen.</p>

          {errors.images && <p className="mt-1 text-xs text-red-400">{errors.images.message}</p>}

          {/* Vista previa de imágenes en Base64 */}
          {imageUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {imageUrls.map((base64, i) => (
                <div key={i} className="relative group aspect-square overflow-hidden rounded-lg border border-bedoya-gold/20 bg-bedoya-navy/40">
                  <img src={base64} alt={`Imagen ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white opacity-0 shadow-lg transition group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-2 py-1 text-center text-[10px] text-white">
                    Imagen {i + 1}
                  </div>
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