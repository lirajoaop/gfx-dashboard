import { z } from 'zod'
import { OrderStatus } from '@prisma/client'

/** POST /api/orders */
export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, 'customerName must not be empty'),
  items: z
    .array(
      z.object({
        productName: z.string().trim().min(1, 'productName must not be empty'),
        quantity: z.number().int().positive('quantity must be greater than 0'),
        price: z.number().nonnegative('price must not be negative'),
      }),
    )
    .min(1, 'an order must have at least one item'),
})

export type CreateOrderDto = z.infer<typeof createOrderSchema>
export type CreateOrderItemDto = CreateOrderDto['items'][number]

/** PATCH /api/orders/:id/status */
export const updateOrderStatusSchema = z.object({
  status: z.enum(OrderStatus),
})

export type UpdateOrderStatusDto = z.infer<typeof updateOrderStatusSchema>

/** GET /api/orders?status=... */
export const listOrdersQuerySchema = z.object({
  status: z.enum(OrderStatus).optional(),
})

export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>
