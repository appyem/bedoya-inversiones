"use client";

import { useState } from "react";
import { Zap, Check, Clock } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import type { Product } from "@/lib/types";

interface AddToCartButtonProps {
  product: Pick<Product, "id" | "name" | "price" | "promotionalPrice" | "stock" | "images" | "sku">;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const [isAdded, setIsAdded] = useState(false);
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
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition ${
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
          ¡Activado!
        </>
      ) : (
        <>
          {isPreOrder ? <Clock className="h-4 w-4" /> : <Zap className="h-4 w-4" aria-hidden="true" />}
          {isPreOrder ? "Activación en 5-7 días" : "Activar ahora"}
        </>
      )}
    </button>
  );
}
