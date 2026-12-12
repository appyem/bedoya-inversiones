"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, db } from "@/lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { Loader2 } from "lucide-react";

interface AdminGuardProps {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (!firebaseUser) {
        router.push("/login");
        return;
      }

      try {
        // Verificar rol contra colección 'admins' en Firestore
        const adminDocRef = doc(db, "admins", firebaseUser.uid);
        const adminSnap = await getDoc(adminDocRef);

        if (!adminSnap.exists()) {
          router.push("/login");
        } else {
          setIsAuthorized(true);
        }
      } catch (error) {
        console.error("[AdminGuard] Error verificando acceso:", error);
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Mientras verifica, mostrar spinner de carga
  if (isAuthorized === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bedoya-navy">
        <Loader2 className="h-8 w-8 animate-spin text-bedoya-gold" />
      </div>
    );
  }

  // Si no está autorizado, no renderizar nada (la redirección ya se ejecutó)
  if (!isAuthorized) {
    return null;
  }

  // Usuario autorizado: renderizar contenido protegido
  return <>{children}</>;
}