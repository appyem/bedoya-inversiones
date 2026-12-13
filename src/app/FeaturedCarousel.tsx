"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatCOP, getFinalPrice, getDiscountPercentage } from "@/lib/utils/format";

interface FeaturedCarouselProps {
  products: Product[];
}

export function FeaturedCarousel({ products }: FeaturedCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || products.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % products.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused, products.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 10000);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + products.length) % products.length);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 10000);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % products.length);
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 10000);
  };

  if (products.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-dashed border-bedoya-gold/30 bg-bedoya-navy/60 p-12 text-center">
        <div>
          <Sparkles className="mx-auto h-12 w-12 text-bedoya-gold/40" />
          <p className="mt-4 text-lg font-semibold text-white">Próximamente productos destacados</p>
          <p className="mt-2 text-sm text-bedoya-white/60">
            El administrador aún no ha destacado productos. ¡Vuelve pronto!
          </p>
        </div>
      </div>
    );
  }

  const currentProduct = products[currentIndex];
  const finalPrice = getFinalPrice(currentProduct.price, currentProduct.promotionalPrice);
  const discount = getDiscountPercentage(currentProduct.price, currentProduct.promotionalPrice);
  const mainImage = currentProduct.images?.[0] || "/logo-bedoya.png";

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-bedoya-gold/20 bg-bedoya-navy/80 shadow-2xl shadow-bedoya-gold/20"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative aspect-[16/10] w-full">
        <Image
          src={mainImage}
          alt={currentProduct.name}
          fill
          className="object-cover transition-all duration-700"
          priority
        />

        <div className="absolute inset-0 bg-gradient-to-t from-bedoya-navy via-bedoya-navy/40 to-transparent" />

        {discount && (
          <span className="absolute left-4 top-4 rounded-full bg-bedoya-gold px-3 py-1 text-sm font-bold text-bedoya-navy shadow-lg">
            -{discount}% OFF
          </span>
        )}

        <span className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          ⭐ DESTACADO
        </span>

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <Link href={`/producto/${currentProduct.slug}`} className="block">
            <h3 className="text-2xl font-bold text-white drop-shadow-lg sm:text-3xl">
              {currentProduct.name}
            </h3>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-bedoya-gold drop-shadow-lg">
                {formatCOP(finalPrice)}
              </span>
              {discount && (
                <span className="text-lg text-white/60 line-through">
                  {formatCOP(currentProduct.price)}
                </span>
              )}
            </div>
          </Link>
          <Link
            href={`/producto/${currentProduct.slug}`}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-bedoya-gold px-6 py-3 text-sm font-bold text-bedoya-navy shadow-lg transition hover:bg-white"
          >
            Ver producto
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <button
        onClick={goToPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition hover:bg-black/70"
        aria-label="Producto anterior"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={goToNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition hover:bg-black/70"
        aria-label="Producto siguiente"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute bottom-4 right-4 flex gap-2">
        {products.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all ${
              index === currentIndex ? "w-6 bg-bedoya-gold" : "w-2 bg-white/50 hover:bg-white/80"
            }`}
            aria-label={`Ir al producto ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}