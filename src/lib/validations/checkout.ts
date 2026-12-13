import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  phone: z.string().min(7, "Ingrese un número de teléfono válido"),
  idNumber: z.string().min(5, "La cédula o ID es obligatoria"),
  address: z.string().min(5, "La dirección es obligatoria"),
  city: z.string().optional().default(""),
  department: z.string().optional().default(""),
  paymentMethod: z.string().min(1, "Seleccione un método de pago"),
  // ✅ Campos de crédito (opcionales, se validan en el componente)
  initialPayment: z.coerce.number().min(0, "El abono inicial debe ser mayor a 0").optional(),
  numberOfInstallments: z.coerce.number().int().min(2, "Mínimo 2 cuotas").max(24, "Máximo 24 cuotas").optional(),
  frequency: z.enum(["daily", "weekly", "biweekly", "monthly"]).optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;