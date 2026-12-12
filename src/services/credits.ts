import type { Credit } from "@/lib/types";

/**
 * Retorna lista vacía segura.
 * La colección 'credits' no existe en este proyecto.
 */
export async function getActiveCredits(): Promise<Credit[]> {
  return [];
}

/**
 * Retorna contadores en cero seguros.
 * Evita errores en el dashboard cuando no hay datos de créditos.
 */
export async function getCreditTrafficLightCounts() {
  return {
    overdue: 0,
    dueIn1Day: 0,
    dueIn2Days: 0,
    dueIn1Week: 0,
    onTime: 0,
  };
}

/**
 * Stub seguro para obtener crédito por ID.
 */
export async function getCreditById(creditId: string): Promise<Credit | null> {
  return null;
}

/**
 * Stub seguro para crear crédito.
 */
export async function createCredit(data: any): Promise<string> {
  console.warn("[credits] Creación de crédito deshabilitada temporalmente.");
  return "temp-credit-id";
}