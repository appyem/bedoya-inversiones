import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Zap, Palette } from "lucide-react";
import { getProductBySlug } from "@/services/products";
import { formatCOP, getFinalPrice, getDiscountPercentage } from "@/lib/utils/format";
import { AddToCartButton } from "@/components/cart/AddToCartButton";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Producto no encontrado" };
  }
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images.length > 0 ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.isActive) {
    notFound();
  }

  const finalPrice = getFinalPrice(product.price, product.promotionalPrice);
  const discount = getDiscountPercentage(product.price, product.promotionalPrice);
  const mainImage = product.images[0] || "/appygo-logo.png";
  const isOutOfStock = product.stock <= 0;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb / Volver */}
      <Link
        href="/catalogo"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-appy-white-tech/60 transition hover:text-appy-cyan-digital"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al catálogo
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Galería de Imágenes */}
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-appy-cyan-digital/20 bg-appy-blue-deep/60">
          <Image
            src={mainImage}
            alt={product.name}
            fill
            className="object-contain p-4 sm:p-8"
            priority
          />
          {discount && (
            <span className="absolute left-4 top-4 rounded-full bg-appy-cyan-digital px-3 py-1.5 text-sm font-bold text-appy-blue-deep shadow-md">
              -{discount}%
            </span>
          )}
        </div>

        {/* Información del Producto */}
        <div className="flex flex-col">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-appy-cyan-digital/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-appy-cyan-digital">
              {product.categoryId}
            </span>
            {isOutOfStock ? (
              <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400">
                Agotado
              </span>
            ) : product.stock <= 5 ? (
              <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400">
                ¡Solo {product.stock} disponibles!
              </span>
            ) : (
              <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                En stock
              </span>
            )}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-appy-white-tech/70">
            {product.description}
          </p>

          {/* Precios */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-appy-cyan-digital">
              {formatCOP(finalPrice)}
            </span>
            {discount && (
              <span className="text-xl text-appy-white-tech/40 line-through">
                {formatCOP(product.price)}
              </span>
            )}
          </div>

          {/* Opciones de Personalización */}
          {product.allowsCustomization && (
            <div className="mt-6 rounded-xl border border-appy-cyan-digital/20 bg-appy-cyan-digital/10 p-4">
              <h3 className="flex items-center gap-2 text-sm font-bold text-appy-cyan-digital">
                <Palette className="h-4 w-4" />
                Personalización disponible
              </h3>
              <p className="mt-1 text-sm text-appy-white-tech/70">
                Este producto admite nombre, número y colores. Las opciones de personalización se habilitarán en el carrito.
              </p>
            </div>
          )}

          {/* Botón de Acción (Componente funcional) */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AddToCartButton product={product} />
          </div>

          {/* Beneficios rápidos */}
          <div className="mt-8 grid gap-4 border-t border-appy-cyan-digital/10 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Zap className="mt-0.5 h-5 w-5 text-appy-cyan-digital" />
              <div>
                <p className="text-sm font-semibold text-white">Entrega inmediata</p>
                <p className="text-xs text-appy-white-tech/60">Recibe tu producto al instante.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-appy-cyan-digital" />
              <div>
                <p className="text-sm font-semibold text-white">100% Original</p>
                <p className="text-xs text-appy-white-tech/60">Productos verificados y de calidad.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
