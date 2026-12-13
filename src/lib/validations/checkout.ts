import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  phone: z.string().min(7, "Ingrese un número de teléfono válido"),
  idNumber: z.string().min(5, "La cédula o ID es obligatoria"),
  address: z.string().min(5, "La dirección es obligatoria"),
  city: z.string().optional().default(""),
  department: z.string().optional().default(""),
  paymentMethod: z.string().min(1, "Seleccione un método de pago"),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;