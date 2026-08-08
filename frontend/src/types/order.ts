export const ORDER_STATUSES = ['PENDING', 'DELIVERED', 'CANCELLED'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendente',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
}

/** Mirrors the API response contract (OrderResponse on the backend). */
export interface OrderItem {
  id: string
  productName: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  customerName: string
  status: OrderStatus
  totalValue: number
  itemsCount: number
  items: OrderItem[]
  createdAt: string
}

/** Payload for POST /api/orders. No totalValue or status: the server owns those. */
export interface CreateOrderItemInput {
  productName: string
  quantity: number
  price: number
}

export interface CreateOrderInput {
  customerName: string
  items: CreateOrderItemInput[]
}

/** Error shape returned by the backend error middleware. */
export interface ApiErrorBody {
  message: string
  issues?: { field: string; message: string }[]
}
