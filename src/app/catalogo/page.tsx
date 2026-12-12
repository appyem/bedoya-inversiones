"use client";

import { useEffect, useState } from "react";
import { getActiveProducts } from "@/services/admin/products";
import { getActiveCategories } from "@/services/categories";
import type { Product, Category } from "@/lib/types";
import { formatCOP } from "@/lib/utils/format";

export default function CatalogoPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [prods, cats] = await Promise.all([getActiveProducts(), getActiveCategories()]);
        setProducts(prods);
        setCategories(cats);
      } catch (error) {
        console.error("[catalogo] Error:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.categoryId === selectedCategory)
    : products;

  if (isLoading) return <div className="flex min-h-[60vh] items-center justify-center"><span className="text-bedoya-gold">Cargando...</span></div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-white">Catálogo</h1>

      {/* Filtro por categoría */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => setSelectedCategory("")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${!selectedCategory ? "bg-bedoya-gold text-bedoya-navy" : "border border-bedoya-gold/20 text-white hover:bg-bedoya-gold/10"}`}>
          Todos
        </button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${selectedCategory === cat.id ? "bg-bedoya-gold text-bedoya-navy" : "border border-bedoya-gold/20 text-white hover:bg-bedoya-gold/10"}`}>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid de productos */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <div key={product.id} className="rounded-2xl border border-bedoya-gold/15 bg-bedoya-navy/60 p-4">
            <div className="mb-3 aspect-square overflow-hidden rounded-xl bg-bedoya-navy/40">
              {product.images?.[0] ? (
                <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-white/20">Sin imagen</div>
              )}
            </div>
            <h3 className="font-semibold text-white">{product.name}</h3>
            <p className="mt-1 text-sm text-bedoya-gold">{formatCOP(product.price)}</p>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="mt-8 text-center text-white/60">No hay productos en esta categoría</p>
      )}
    </div>
  );
}