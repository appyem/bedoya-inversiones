"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Mail, Lock, User, AlertCircle } from "lucide-react";
import { loginUser, registerUser } from "@/services/auth";

// ✅ FIX: Cambiado de email() a string().min(3) para aceptar cédulas, usuarios o emails
const authSchema = z.object({
  identifier: z.string().min(3, "El usuario o correo debe tener al menos 3 caracteres"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  displayName: z.string().optional(),
});

type AuthFormData = z.infer<typeof authSchema>;

const inputClass =
  "w-full rounded-xl border border-bedoya-gold-light/20 bg-bedoya-navy py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-bedoya-white/30 focus:border-bedoya-gold-light focus:outline-none focus:ring-2 focus:ring-bedoya-gold-light/30";

export default function LoginPage() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<AuthFormData>({
    resolver: zodResolver(authSchema),
    defaultValues: { identifier: "", password: "", displayName: "" },
  });

    const onSubmit = async (data: AuthFormData) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // NO usamos isRegistering porque no hay registro público
      const result = await loginUser(data.identifier, data.password);
      
      if (!result.success) {
        setErrorMessage(result.error || "Usuario o contraseña incorrectos.");
      } else if (result.isAdmin) {
        // ✅ Usa el flag directo de loginUser (verifica colección 'admins')
        router.push("/admin");
      } else {
        // Usuario válido pero no está en la colección 'admins'
        setErrorMessage("Acceso denegado. Solo administradores autorizados pueden ingresar.");
      }
    } catch {
      setErrorMessage("Ocurrió un error inesperado. Intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setErrorMessage(null);
    reset();
  };

  return (
    <section className="mx-auto flex min-h-[80vh] w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-bedoya-white/60 transition hover:text-bedoya-gold-light"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al inicio
      </Link>

      <div className="rounded-2xl border border-bedoya-gold-light/15 bg-bedoya-navy/60 p-8 shadow-xl">
        <div className="mb-6 flex items-center gap-3">
          <Image src="/logo-bedoya.png" alt="Inversiones Bedoya" width={40} height={40} className="h-10 w-10 object-contain" />
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {isRegistering ? "Crea tu cuenta" : "Bienvenido de nuevo"}
            </h1>
            <p className="text-xs text-bedoya-gold-light">Inversiones Bedoya | Tu tienda virtual.</p>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {isRegistering && (
            <div>
              <label className="mb-1 block text-sm font-medium text-bedoya-white/80">Nombre completo *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bedoya-white/40" />
                <input {...register("displayName")} className={inputClass} placeholder="Juan Pérez" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-bedoya-white/80">Usuario o Correo *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bedoya-white/40" />
              {/* ✅ FIX: type="text" y register="identifier" */}
              <input {...register("identifier")} type="text" className={inputClass} placeholder="usuario@correo.com o cédula" />
            </div>
            {errors.identifier && <p className="mt-1 text-xs text-red-400">{errors.identifier.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-bedoya-white/80">Contraseña *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bedoya-white/40" />
              <input {...register("password")} type="password" className={inputClass} placeholder="••••••••" />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-bedoya-gold-light px-6 py-3 text-sm font-bold text-bedoya-navy shadow-lg transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-bedoya-navy border-t-transparent" />
            ) : (
              isRegistering ? "Crear cuenta" : "Iniciar sesión"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-bedoya-white/60">
          {isRegistering ? "¿Ya tienes una cuenta?" : "¿No tienes una cuenta?"}{" "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-semibold text-bedoya-gold-light transition hover:text-white hover:underline"
          >
            {isRegistering ? "Inicia sesión aquí" : "Regístrate gratis"}
          </button>
        </div>
      </div>
    </section>
  );
}