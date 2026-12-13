// ============================================================
// TIPOS - INVERSIONES BEDOYA
// Tienda virtual con sistema de créditos y categorías dinámicas
// ============================================================

// Roles de usuario
export type UserRole = "client" | "admin";

// Estados de un pedido
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

// Tipo de pago del pedido
export type PaymentType = "cash" | "credit";

// Estados de pago (para abonos/cuotas)
export type PaymentStatus = "pending" | "approved" | "rejected" | "refunded";

// Frecuencia de pago de cuotas
export type InstallmentFrequency = "daily" | "weekly" | "biweekly" | "monthly";

// Estado de un crédito
export type CreditStatus = "active" | "paid" | "overdue";

// ============================================================
// CATEGORÍA (dinámica, creada desde admin)
// ============================================================
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string; // emoji o nombre de icono lucide
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// PRODUCTO (físico, sin suscripciones)
// ============================================================
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string; // referencia a Category.id
  images: string[];
  price: number;
  promotionalPrice?: number;
  sku: string;
  stock: number;
  isActive: boolean;
  isFeatured?: boolean; // ✅ NUEVO: marca si el producto aparece en el carrusel del home
  allowsCustomization: boolean;
  customizationOptions?: {
    hasName: boolean;
    hasNumber: boolean;
    hasColors: boolean;
    maxTextLength?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// ÍTEM EN EL CARRITO / DETALLE DE PEDIDO
// ============================================================
export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image: string;
  customization?: {
    name?: string;
    number?: string;
    colors?: string;
    text?: string;
  };
}

// ============================================================
// DATOS DEL CLIENTE (para checkout y créditos)
// ============================================================
export interface ClientData {
  fullName: string;
  phone: string;
  idNumber: string; // Cédula / ID
  address: string;
  department?: string;
  city?: string;
}

// ============================================================
// CUOTA INDIVIDUAL DENTRO DE UN CRÉDITO
// ============================================================
export interface Installment {
  number: number; // número de cuota (1, 2, 3...)
  amount: number; // valor de la cuota
  dueDate: Date; // fecha de vencimiento
  paid: boolean; // si ya fue pagada
  paidAt?: Date; // fecha real de pago
  paymentId?: string; // referencia al pago registrado
}

// ============================================================
// CRÉDITO (sistema de pagos a plazos)
// ============================================================
export interface Credit {
  id: string;
  orderId: string; // referencia al pedido original
  client: ClientData;
  products: {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  totalAmount: number; // precio total del pedido
  initialPayment: number; // cuota inicial (abono inicial)
  remainingBalance: number; // saldo pendiente después del abono inicial
  numberOfInstallments: number; // cantidad de cuotas
  installmentValue: number; // valor de cada cuota
  frequency: InstallmentFrequency; // diaria, semanal, quincenal, mensual
  startDate: Date; // fecha de inicio del crédito
  installments: Installment[]; // array de todas las cuotas calculadas
  status: CreditStatus;
  nextDueDate?: Date; // próxima fecha de pago pendiente
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// PAGO / ABONO REGISTRADO
// ============================================================
export interface Payment {
  id: string;
  creditId: string; // referencia al crédito
  clientId: string; // ID del cliente (cédula)
  clientName: string;
  clientPhone: string;
  amount: number; // monto del abono
  appliedToInstallment: number; // número de cuota a la que se aplicó
  paymentMethod: string; // efectivo, transferencia, etc.
  reference?: string; // número de referencia / comprobante
  paidAt: Date; // fecha real del pago
  notes?: string;
  createdAt: Date;
}

// ============================================================
// PEDIDO (Order) - soporta contado y crédito
// ============================================================
export interface Order {
  id: string;
  userId: string;
  guestEmail?: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  currency: "COP";
  shippingAddress: {
    fullName: string;
    phone: string;
    department: string;
    city: string;
    address: string;
    addressDetail?: string;
  };
  status: OrderStatus;
  paymentType: PaymentType; // "cash" o "credit"
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  paymentReference?: string;
  creditId?: string; // si es a crédito, referencia al documento Credit
  initialPayment?: number; // abono inicial si es crédito
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================
// USUARIO DEL SISTEMA
// ============================================================
export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  createdAt: Date;
}