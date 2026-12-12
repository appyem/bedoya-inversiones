"use client";

import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { useState, useEffect } from "react";

export function SuccessBanner() {
  const router = useRouter();
  
  // Inicialización perezosa para evitar setState en useEffect
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("success") === "true";
  });

  useEffect(() => {
    if (isVisible) {
      const url = new URL(window.location.href);
      url.searchParams.delete("success");
      router.replace(url.toString(), { scroll: false });
    }
  }, [isVisible, router]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-24 left-1/2 z-50 w-[90%] max-w-lg -translate-x-1/2 rounded-2xl border border-green-200 bg-green-50 p-4 shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="h-6 w-6 flex-shrink-0 text-green-600" />
        <div className="flex-1">
          <h3 className="text-base font-bold text-green-800">¡Compra realizada con éxito!</h3>
          <p className="mt-1 text-sm text-green-700">
            Tu pedido ha sido recibido. Revisa tu correo electrónico para ver los detalles y el seguimiento de tu pedido. ¡Gracias por elegir Inversiones Bedoya! 💪
          </p>
        </div>
        <button 
          onClick={() => setIsVisible(false)} 
          className="rounded-full p-1 text-green-600 transition hover:bg-green-100 hover:text-green-800"
          aria-label="Cerrar mensaje"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
