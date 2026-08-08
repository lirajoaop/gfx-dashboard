import type { Request, Response } from 'express'
import {
  createOrderSchema,
  listOrdersQuerySchema,
  updateOrderStatusSchema,
} from '../dtos/order.dto'
import { orderService } from '../services/order.service'

/**
 * HTTP layer: parses and validates the request, delegates to the service and
 * picks the status code. No business logic lives here.
 *
 * There is no try/catch: Express 5 forwards rejected promises to the error
 * middleware automatically, so both Zod failures and service errors land there.
 */
export const orderController = {
  async list(req: Request, res: Response): Promise<void> {
    const query = listOrdersQuerySchema.parse(req.query)
    const orders = await orderService.list(query)

    res.status(200).json(orders)
  },

  async create(req: Request, res: Response): Promise<void> {
    const dto = createOrderSchema.parse(req.body)
    const order = await orderService.create(dto)

    // 201 Created: a new resource now exists at a new URL.
    res.status(201).json(order)
  },

  async updateStatus(
    req: Request<{ id: string }>,
    res: Response,
  ): Promise<void> {
    const dto = updateOrderStatusSchema.parse(req.body)
    const order = await orderService.updateStatus(req.params.id, dto)

    res.status(200).json(order)
  },
}
