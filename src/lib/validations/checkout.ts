import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  phone: z.string().min(10, "Ingrese un número de teléfono válido"),
  idNumber: z.string().min(5, "La cédula o ID es obligatoria"),
  address: z.string().min(5, "La dirección es obligatoria"),
  city: z.string().optional(),
  department: z.string().optional(),
  paymentMethod: z.string().min(1, "Seleccione un método de pago"),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: "Debe aceptar los términos y condiciones",
  }),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;