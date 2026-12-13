"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Home, Menu, X, Shield, LogOut } from "lucide-react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { useCartStore } from "@/stores/cartStore";
import { useRouter } from "next/navigation";

export function SiteHeader() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const cartItemsCount = useCartStore((state) => state.items.length);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const tokenResult = await currentUser.getIdTokenResult();
          setIsAdmin(tokenResult.claims.admin === true);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
    setIsMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-bedoya-gold/10 bg-bedoya-navy/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo-bedoya.png" alt="Inversiones Bedoya" width={40} height={40} className="h-10 w-10 object-contain" />
          <div className="hidden sm:block">
            <h1 className="text-lg font-extrabold tracking-tight text-white">Inversiones Bedoya</h1>
            <p className="text-[10px] leading-none text-bedoya-gold-light">Tu tienda virtual</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {/* ✅ BOTÓN INICIO AGREGADO - ESCRITORIO */}
          <Link href="/" className="flex items-center gap-2 text-sm font-medium text-bedoya-white/70 transition hover:text-bedoya-gold">
            <Home className="h-4 w-4" /> Inicio
          </Link>

          <Link href="/catalogo" className="flex items-center gap-2 text-sm font-medium text-bedoya-white/70 transition hover:text-bedoya-gold">
            <ShoppingCart className="h-4 w-4" /> Catálogo
          </Link>

          {isAdmin && (
            <Link href="/admin" className="flex items-center gap-2 text-sm font-bold text-bedoya-gold transition hover:text-white">
              <Shield className="h-4 w-4" /> Panel Admin
            </Link>
          )}
          
          {!isAdmin && (
            <Link href="/login" className="flex items-center gap-2 text-sm font-medium text-bedoya-white/70 transition hover:text-bedoya-gold">
              Ingresar como Admin
            </Link>
          )}

          {isAdmin && (
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-red-400 transition hover:text-red-300">
              <LogOut className="h-4 w-4" /> Salir
            </button>
          )}

          {/* CARRITO */}
          <Link href="/carrito" className="relative flex items-center justify-center rounded-xl border border-bedoya-gold/30 bg-bedoya-gold/10 p-2.5 transition hover:border-bedoya-gold hover:bg-bedoya-gold/20">
            <ShoppingCart className="h-5 w-5 text-bedoya-gold" />
            {cartItemsCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-lg ring-2 ring-bedoya-navy">
                {cartItemsCount}
              </span>
            )}
          </Link>
        </nav>

        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-white p-2">
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isMenuOpen && (
        <div className="border-t border-bedoya-gold/10 bg-bedoya-navy px-4 py-4 md:hidden space-y-3">
          {/* ✅ BOTÓN INICIO AGREGADO - MÓVIL */}
          <Link href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium text-white">
            <Home className="h-4 w-4 text-bedoya-gold" /> Inicio
          </Link>

          <Link href="/catalogo" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium text-white">
            <ShoppingCart className="h-4 w-4 text-bedoya-gold" /> Catálogo
          </Link>

          {isAdmin ? (
            <>
              <Link href="/admin" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 text-sm font-bold text-bedoya-gold">
                <Shield className="h-4 w-4" /> Panel Admin
              </Link>
              <button onClick={handleLogout} className="flex w-full items-center gap-3 text-sm font-medium text-red-400">
                <LogOut className="h-4 w-4" /> Cerrar Sesión
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 text-sm font-medium text-white">
              Ingresar como Admin
            </Link>
          )}
          <Link href="/carrito" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between rounded-lg border border-bedoya-gold/20 bg-bedoya-gold/5 px-4 py-2 text-sm font-medium text-white">
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-bedoya-gold" /> Carrito
            </span>
            {cartItemsCount > 0 && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                {cartItemsCount}
              </span>
            )}
          </Link>
        </div>
      )}
    </header>
  );
}