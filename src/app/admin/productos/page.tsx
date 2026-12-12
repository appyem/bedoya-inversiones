"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { getAllProductsForAdmin, deleteProduct, updateProduct } from "@/services/admin/products";
import { getActiveCategories } from "@/services/categories";
import type { Product, Category } from "@/lib/types";
import { formatCOP } from "@/lib/utils/format";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prods, cats] = await Promise.all([
          getAllProductsForAdmin(),
          getActiveCategories(),
        ]);

        // Convertir array de categorías a mapa para lookup rápido
        const catMap: Record<string, string> = {};
        cats.forEach((c: Category) => { catMap[c.id] = c.name; });

        setProducts(prods);
        setCategories(catMap);
      } catch (error) {
        console.error("[admin/products] Error al cargar datos:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleToggleActive = async (product: Product) => {
    try {
      await updateProduct(product.id, { isActive: !product.isActive });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, isActive: !p.isActive } : p
        )
      );
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error al actualizar producto";
      alert(message);
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("¿Está seguro de eliminar este producto? Esta acción no se puede deshacer.")) return;

    setDeletingId(productId);
    try {
      await deleteProduct(productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error al eliminar producto";
      alert(message);
    } finally {
      setDeletingId(null);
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
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Productos</h1>
        <Link href="/admin/productos/nuevo" className="btn-primary">
          <Plus className="h-4 w-4" /> Nuevo producto
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-bedoya-gold/20 bg-bedoya-navy/40 py-16 text-center">
          <p className="text-lg font-semibold text-white">No hay productos registrados</p>
          <p className="mt-1 text-sm text-white/60">Crea tu primer producto para comenzar.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-bedoya-gold/10 bg-bedoya-navy/80">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Producto</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/60">Categoría</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Precio</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Stock</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-white/60">Estado</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-white/60">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bedoya-gold/10">
                {products.map((product) => (
                  <tr key={product.id} className="transition hover:bg-bedoya-gold/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{product.name}</p>
                      <p className="text-xs text-white/50">SKU: {product.sku}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/70">
                      {categories[product.categoryId] || product.categoryId}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-white">
                      {formatCOP(product.price)}
                      {product.promotionalPrice && product.promotionalPrice > 0 && (
                        <span className="ml-2 text-xs text-bedoya-gold line-through">
                          {formatCOP(product.promotionalPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-sm text-white">
                      {product.stock}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleActive(product)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.isActive
                            ? "bg-green-500/10 text-green-400 border border-green-500/30"
                            : "bg-red-500/10 text-red-400 border border-red-500/30"
                        }`}
                      >
                        {product.isActive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {product.isActive ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className="rounded-lg border border-bedoya-gold/20 p-1.5 text-white transition hover:bg-bedoya-gold/10"
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          disabled={deletingId === product.id}
                          className="rounded-lg border border-red-500/20 p-1.5 text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                          title="Eliminar"
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}