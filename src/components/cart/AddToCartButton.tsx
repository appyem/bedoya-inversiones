"use client";

import { useState } from "react";
import { ShoppingCart, Check, Clock, X } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import type { Product } from "@/lib/types";

interface AddToCartButtonProps {
  product: Pick<Product, "id" | "name" | "price" | "promotionalPrice" | "stock" | "images" | "sku">;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const [isAdded, setIsAdded] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const isPreOrder = product.stock <= 0;

  const handleAdd = () => {
    const finalPrice =
      product.promotionalPrice && product.promotionalPrice > 0
        ? product.promotionalPrice
        : product.price;

    const cartItem = {
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: finalPrice,
      quantity: 1,
      image: product.images[0] || "/logo-bedoya.png",
    };

    addItem(cartItem, product.stock);
    setIsAdded(true);
    setShowToast(true);

    // Ocultar mensaje después de 3 segundos
    setTimeout(() => {
      setShowToast(false);
      setIsAdded(false);
    }, 3000);
  };

  return (
    <>
      {/* ✅ Toast elegante flotante */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/90 px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur-sm animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
            <Check className="h-4 w-4" />
          </div>
          <span>Producto agregado al carrito</span>
          <button
            onClick={() => setShowToast(false)}
            className="ml-2 rounded-full p-0.5 text-white/70 transition hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
          isAdded
            ? "bg-green-500 text-white hover:bg-green-600"
            : isPreOrder
              ? "border border-bedoya-gold-light/40 bg-bedoya-gold-light/10 text-bedoya-gold-light hover:bg-bedoya-gold-light/20"
              : "bg-bedoya-gold text-white hover:bg-bedoya-gold-light hover:text-bedoya-navy"
        }`}
      >
        {isAdded ? (
          <>
            <Check className="h-4 w-4" />
            ¡Agregado al carrito!
          </>
        ) : (
          <>
            {isPreOrder ? <Clock className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
            {isPreOrder ? "Reservar producto" : "Agregar al carrito"}
          </>
        )}
      </button>
    </>
  );
}