import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Flame,
  Play,
  Sparkles,
  Zap,
  ShieldCheck,
  Clock,
  CreditCard,
} from "lucide-react";
import { getActiveProducts } from "@/services/products";
import { formatCOP, getFinalPrice, getDiscountPercentage } from "@/lib/utils/format";
import { FloatingDigital } from "@/components/decorations/FloatingDigital";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { SuccessBanner } from "@/components/ui/SuccessBanner";

// ✅ Forzar renderizado dinámico para ver precios/promociones actualizadas al instante
export const dynamic = "force-dynamic";

const appyCategories = [
  { slug: "streaming", name: "Inversiones Bedoya PLAY", emoji: "🎬", description: "Streaming y entretenimiento" },
  { slug: "deportes", name: "Inversiones Bedoya SPORTS", emoji: "", description: "Deportes en vivo" },
  { slug: "musica", name: "Inversiones Bedoya MUSIC", emoji: "🎵", description: "Música sin límites" },
  { slug: "productividad", name: "Inversiones Bedoya TOOLS", emoji: "🛠️", description: "Herramientas digitales" },
  { slug: "ia", name: "Inversiones Bedoya AI", emoji: "🤖", description: "Inteligencia artificial" },
  { slug: "educacion", name: "Inversiones Bedoya LEARN", emoji: "📚", description: "Educación online" },
  { slug: "gaming", name: "Inversiones Bedoya GAMING", emoji: "", description: "Videojuegos" },
  { slug: "especiales", name: "Inversiones Bedoya BOX", emoji: "🎁", description: "Productos especiales" },
];

const digitalBenefits = [
  { icon: Zap, title: "Entrega inmediata", text: "Recibe tu código de activación al instante, en segundos." },
  { icon: ShieldCheck, title: "Pago 100% seguro", text: "Transacciones verificadas y protegidas de extremo a extremo." },
  { icon: Clock, title: "Soporte 24/7", text: "Atención por WhatsApp cuando lo necesites, todos los días." },
  { icon: CreditCard, title: "Múltiples medios de pago", text: "Paga contraentrega, transferencia o tarjeta como prefieras." },
];

export default async function HomePage() {
  const allProducts = await getActiveProducts();

  // 1. Productos "calientes / en promoción": los que tienen precio promocional o descuento
  const hotProducts = allProducts
    .filter((p) => {
      const disc = getDiscountPercentage(p.price, p.promotionalPrice);
      return (p.promotionalPrice && p.promotionalPrice > 0) || (disc && disc > 0);
    })
    .sort((a, b) => {
      const discA = getDiscountPercentage(a.price, a.promotionalPrice) || 0;
      const discB = getDiscountPercentage(b.price, b.promotionalPrice) || 0;
      return discB - discA;
    });

  // 2. Agrupar el resto por categoría para los carruseles
  const groupedByCategory = allProducts.reduce((acc, product) => {
    const cat = product.categoryId || "otros";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {} as Record<string, typeof allProducts>);

  return (
    <>
      <SuccessBanner />

      {/* HERO tipo streaming */}
      <section className="relative overflow-hidden bg-gradient-to-br from-bedoya-navy via-bedoya-navy to-bedoya-gold/30 text-white">
        <FloatingDigital count={7} className="opacity-60" />
        <div
          aria-hidden
          className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(22,184,240,0.25),_transparent_60%)]"
        />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-bedoya-gold-light/30 bg-bedoya-gold-light/10 px-3 py-1 text-xs font-semibold text-bedoya-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              Tu tienda virtual
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Solo original
              <br />
              en un solo lugar:
              <span className="text-bedoya-gold-light"> Inversiones Bedoya</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-bedoya-white/80 sm:text-lg">
              Streaming, música, deportes, IA, educación, gaming y herramientas digitales.
              Activa tu mundo digital en un solo lugar, con entrega inmediata y pago seguro.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="btn-primary">
                Explorar catálogo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#calientes"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-bedoya-gold-light/40 bg-transparent px-5 py-3 text-sm font-semibold text-white transition hover:bg-bedoya-gold-light/10"
              >
                <Flame className="h-4 w-4 text-bedoya-gold-light" />
                Ver calientes
              </a>
            </div>
          </div>

          {/* Mockup de pantalla de streaming con logo Inversiones Bedoya */}
          <div className="relative z-10 flex items-center justify-center">
            <div className="relative w-full max-w-sm rounded-2xl border border-bedoya-gold-light/20 bg-bedoya-navy/80 p-4 shadow-2xl shadow-bedoya-gold/30 backdrop-blur">
              <div className="flex items-center gap-2 border-b border-bedoya-gold-light/10 pb-3">
                <span className="h-3 w-3 rounded-full bg-bedoya-gold-light" />
                <span className="h-3 w-3 rounded-full bg-bedoya-gold" />
                <span className="h-3 w-3 rounded-full bg-bedoya-white/40" />
                <span className="ml-2 text-xs font-semibold text-bedoya-white/60">Inversiones Bedoya.com.co</span>
              </div>
              <div className="relative mt-3 flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-bedoya-gold/40 to-bedoya-gold-light/20">
                <Image
                  src="/logo-bedoya.png"
                  alt="Inversiones Bedoya"
                  width={160}
                  height={160}
                  className="h-28 w-28 object-contain drop-shadow-[0_0_25px_rgba(22,184,240,0.5)]"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm ring-1 ring-white/30 transition hover:scale-110">
                    <Play className="h-6 w-6 fill-white text-white" />
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {appyCategories.slice(0, 4).map((c) => (
                  <div
                    key={c.slug}
                    className="flex aspect-square items-center justify-center rounded-lg bg-bedoya-gold-light/10 text-xl"
                    title={c.name}
                  >
                    {c.emoji}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SLIDER: PRODUCTOS CALIENTES / EN PROMOCIÓN (estilo Netflix) */}
      <section id="calientes" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              <Flame className="h-7 w-7 text-bedoya-gold-light" />
              Calientes y en promoción
            </h2>
            <p className="mt-1 text-sm text-bedoya-white/60">
              Las mejores ofertas digitales, listas para activar ahora.
            </p>
          </div>
          <Link
            href="/catalogo"
            className="hidden text-sm font-semibold text-bedoya-gold-light hover:text-white sm:inline-flex"
          >
            Ver todo →
          </Link>
        </div>

        {hotProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-bedoya-gold-light/20 bg-bedoya-navy/40 p-10 text-center">
            <p className="text-sm text-bedoya-white/60">
              Aún no hay productos en promoción. ¡Vuelve pronto! 
            </p>
          </div>
        ) : (
          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {hotProducts.map((product) => {
              const finalPrice = getFinalPrice(product.price, product.promotionalPrice);
              const discount = getDiscountPercentage(product.price, product.promotionalPrice);
              const mainImage = product.images[0] || "/logo-bedoya.png";

              return (
                <article
                  key={product.id}
                  className="group relative flex w-[200px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-bedoya-gold-light/15 bg-bedoya-navy/60 transition hover:-translate-y-1 hover:border-bedoya-gold-light/40 hover:shadow-xl hover:shadow-bedoya-gold/20 sm:w-[240px]"
                >
                  <Link
                    href={`/producto/${product.slug}`}
                    className="relative block aspect-[3/4] overflow-hidden bg-bedoya-navy"
                  >
                    <Image
                      src={mainImage}
                      alt={product.name}
                      fill
                      sizes="240px"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    {discount && (
                      <span className="absolute left-3 top-3 rounded-full bg-bedoya-gold-light px-2.5 py-1 text-xs font-bold text-bedoya-navy shadow-md">
                        -{discount}%
                      </span>
                    )}
                    <span className="absolute right-3 top-3 rounded-full bg-bedoya-gold/80 px-2 py-1 text-[10px] font-bold text-white">
                      🔥 CALIENTE
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <Link href={`/producto/${product.slug}`}>
                      <h3 className="line-clamp-2 text-sm font-semibold text-white transition group-hover:text-bedoya-gold-light">
                        {product.name}
                      </h3>
                    </Link>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-base font-bold text-bedoya-gold-light">
                        {formatCOP(finalPrice)}
                      </span>
                      {discount && (
                        <span className="text-xs text-bedoya-white/40 line-through">
                          {formatCOP(product.price)}
                        </span>
                      )}
                    </div>

                    <AddToCartButton product={product} />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* CARRUSELES POR CATEGORÍA (estilo Netflix) */}
      <section className="bg-bedoya-navy/40 py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {appyCategories.map((cat) => {
            const products = groupedByCategory[cat.slug] || [];
            if (products.length === 0) return null;

            return (
              <div key={cat.slug} className="mb-12 last:mb-0">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                    <span className="text-2xl">{cat.emoji}</span>
                    {cat.name}
                  </h3>
                  <Link
                    href={`/catalogo?cat=${cat.slug}`}
                    className="text-sm font-semibold text-bedoya-gold-light hover:text-white transition"
                  >
                    Ver todos →
                  </Link>
                </div>

                <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {products.map((product) => {
                    const finalPrice = getFinalPrice(product.price, product.promotionalPrice);
                    const discount = getDiscountPercentage(product.price, product.promotionalPrice);
                    const mainImage = product.images[0] || "/logo-bedoya.png";

                    return (
                      <article
                        key={product.id}
                        className="group relative flex w-[180px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-bedoya-gold-light/15 bg-bedoya-navy/60 transition hover:-translate-y-1 hover:border-bedoya-gold-light/40 sm:w-[220px]"
                      >
                        <Link
                          href={`/producto/${product.slug}`}
                          className="relative block aspect-[3/4] overflow-hidden bg-bedoya-navy"
                        >
                          <Image
                            src={mainImage}
                            alt={product.name}
                            fill
                            sizes="220px"
                            className="object-cover transition duration-500 group-hover:scale-105"
                          />
                          {discount && (
                            <span className="absolute left-3 top-3 rounded-full bg-bedoya-gold-light px-2.5 py-1 text-xs font-bold text-bedoya-navy shadow-md">
                              -{discount}%
                            </span>
                          )}
                        </Link>

                        <div className="flex flex-1 flex-col p-4">
                          <Link href={`/producto/${product.slug}`}>
                            <h3 className="line-clamp-2 text-sm font-semibold text-white transition group-hover:text-bedoya-gold-light">
                              {product.name}
                            </h3>
                          </Link>

                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-base font-bold text-bedoya-gold-light">
                              {formatCOP(finalPrice)}
                            </span>
                            {discount && (
                              <span className="text-xs text-bedoya-white/40 line-through">
                                {formatCOP(product.price)}
                              </span>
                            )}
                          </div>

                          <AddToCartButton product={product} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* BENEFICIOS DIGITALES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          ¿Por qué Inversiones Bedoya?
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {digitalBenefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="rounded-2xl border border-bedoya-gold-light/15 bg-bedoya-navy/60 p-5 transition hover:border-bedoya-gold-light/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-bedoya-gold-light/10 text-bedoya-gold-light">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-white">{b.title}</h3>
                <p className="mt-1 text-sm text-bedoya-white/60">{b.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-bedoya-gold to-bedoya-gold-light text-white">
          <FloatingDigital count={4} className="opacity-20" />
          <div className="relative z-10 grid items-center gap-8 p-8 md:grid-cols-2 md:p-12">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Activa tu mundo digital</h2>
              <p className="mt-2 text-white/90">
                Más digital, más fácil, más Inversiones Bedoya. Encuentra lo que necesitas en un solo clic.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-bedoya-navy px-5 py-3 text-sm font-semibold text-white transition hover:bg-bedoya-navy/80"
                >
                  Ver catálogo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="https://wa.me/573147662813"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/40 bg-transparent px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Cotizar por WhatsApp
                </a>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="/logo-bedoya.png"
                alt="Inversiones Bedoya"
                width={140}
                height={140}
                className="h-28 w-28 object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.4)]"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
