import { Prisma } from '@prisma/client'
import { prisma } from '../lib/prisma'
import { AppError } from '../errors/app-error'
import type {
  CreateOrderDto,
  ListOrdersQuery,
  UpdateOrderStatusDto,
} from '../dtos/order.dto'
import type { OrderResponse } from '../types/order'

/** What Prisma returns for an order queried with its items included. */
type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>

/**
 * Translates a persistence model into the public API contract:
 * Decimal -> number, Date -> ISO string, plus the derived itemsCount.
 */
function toOrderResponse(order: OrderWithItems): OrderResponse {
  return {
    id: order.id,
    customerName: order.customerName,
    status: order.status,
    totalValue: order.totalValue.toNumber(),
    itemsCount: order.items.length,
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      quantity: item.quantity,
      price: item.price.toNumber(),
    })),
    createdAt: order.createdAt.toISOString(),
  }
}

export const orderService = {
  /** Lists orders, newest first, optionally narrowed by status. */
  async list(query: ListOrdersQuery): Promise<OrderResponse[]> {
    const orders = await prisma.order.findMany({
      // An undefined status is ignored by Prisma, so this covers both
      // the filtered and the unfiltered case without branching.
      where: { status: query.status },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })

    return orders.map(toOrderResponse)
  },

  /**
   * Creates an order. The total is derived server-side from the items and the
   * status always starts as PENDING (schema default) — neither is accepted
   * from the client.
   */
  async create(dto: CreateOrderDto): Promise<OrderResponse> {
    const totalValue = dto.items.reduce(
      (total, item) => total.add(new Prisma.Decimal(item.price).mul(item.quantity)),
      new Prisma.Decimal(0),
    )

    // Nested write: order and items are persisted in one implicit transaction.
    const order = await prisma.order.create({
      data: {
        customerName: dto.customerName,
        totalValue,
        items: { create: dto.items },
      },
      include: { items: true },
    })

    return toOrderResponse(order)
  },

  /** Updates an order status, or fails with 404 if the order does not exist. */
  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
  ): Promise<OrderResponse> {
    const existing = await prisma.order.findUnique({ where: { id } })

    if (!existing) {
      throw new AppError(404, `Order ${id} not found`)
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: { items: true },
    })

    return toOrderResponse(order)
  },
}
