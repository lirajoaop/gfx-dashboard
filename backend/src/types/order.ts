import { OrderStatus } from '@prisma/client'

export { OrderStatus }

/**
 * API response contract.
 *
 * Deliberately separate from the Prisma models: Prisma returns `Decimal`
 * objects and `Date` instances, which JSON serializes as strings. The API
 * exposes plain numbers and ISO strings so the frontend needs no parsing.
 */
export interface OrderItemResponse {
  id: string
  productName: string
  quantity: number
  price: number
}

export interface OrderResponse {
  id: string
  customerName: string
  status: OrderStatus
  totalValue: number
  itemsCount: number
  items: OrderItemResponse[]
  createdAt: string
}
