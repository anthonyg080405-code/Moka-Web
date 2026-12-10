export type OrderStatus =
  | 'PENDIENTE'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'ENTREGADO'
  | 'CANCELADO';

/** Lista ordenada de estados para selectores del panel admin */
export const ORDER_STATUS_OPTIONS: readonly OrderStatus[] = [
  'PENDIENTE',
  'EN_PREPARACION',
  'LISTO',
  'ENTREGADO',
  'CANCELADO'
];

/** Etiquetas amigables y colores Bootstrap por cada estado */
export const ORDER_STATUS_META: Record<OrderStatus, { label: string; badgeClass: string }> = {
  PENDIENTE: { label: 'Pendiente', badgeClass: 'bg-warning text-dark' },
  EN_PREPARACION: { label: 'En preparación', badgeClass: 'bg-info text-dark' },
  LISTO: { label: 'Listo para entregar', badgeClass: 'bg-primary' },
  ENTREGADO: { label: 'Entregado', badgeClass: 'bg-success' },
  CANCELADO: { label: 'Cancelado', badgeClass: 'bg-danger' }
};

/** Ítem dentro del payload de creación de pedido */
export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

/** Payload enviado a POST /api/orders */
export interface OrderRequest {
  items: OrderItemRequest[];
  notes?: string;
}

/** Payload enviado a PATCH /api/orders/{id}/status */
export interface OrderStatusUpdateRequest {
  status: OrderStatus;
}

/** Detalle de cada línea de producto devuelta por el backend */
export interface OrderItemResponse {
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

/** Pedido completo devuelto por POST /api/orders, GET /api/orders/my-orders y GET /api/orders */
export interface OrderResponse {
  id: number;
  username: string;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  items: OrderItemResponse[];
}
