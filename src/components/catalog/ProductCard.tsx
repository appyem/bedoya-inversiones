import Link from "next/link";
import Image from "next/image";
import { Zap } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatCOP, getFinalPrice, getDiscountPercentage } from "@/lib/utils/format";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const finalPrice = getFinalPrice(product.price, product.promotionalPrice);
  const discount = getDiscountPercentage(product.price, product.promotionalPrice);
  const mainImage = product.images[0] || "/logo-bedoya.png";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-bedoya-gold-light/15 bg-bedoya-navy/60 transition hover:-translate-y-1 hover:border-bedoya-gold-light/40 hover:shadow-xl hover:shadow-bedoya-gold/20">
      {/* Imagen */}
      <Link
        href={`/producto/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-bedoya-navy"
        aria-label={`Ver detalles de ${product.name}`}
      >
        <Image
          src={mainImage}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Badge de descuento */}
        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-bedoya-gold-light px-2.5 py-1 text-xs font-bold text-bedoya-navy shadow-md">
            -{discount}%
          </span>
        )}

        {/* Badge de entrega inmediata */}
        <span className="absolute right-3 top-3 rounded-full bg-bedoya-gold/90 px-2.5 py-1 text-xs font-semibold text-white shadow-md flex items-center gap-1">
          <Zap className="h-3 w-3" />
          Entrega inmediata
        </span>
      </Link>

      {/* Contenido */}
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/producto/${product.slug}`} className="group/title">
          <h3 className="line-clamp-2 text-sm font-semibold text-white transition group-hover/title:text-bedoya-gold-light">
            {product.name}
          </h3>
        </Link>

        {/* Precios */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-bedoya-gold-light">
            {formatCOP(finalPrice)}
          </span>
          {discount && (
            <span className="text-sm text-bedoya-white/40 line-through">
              {formatCOP(product.price)}
            </span>
          )}
        </div>

        {/* Stock disponible */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="mt-1 text-xs font-medium text-bedoya-gold-light/80">
            ¡Solo {product.stock} disponibles!
          </p>
        )}

        {/* Botón unificado */}
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
