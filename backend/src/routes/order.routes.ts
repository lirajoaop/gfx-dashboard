import { Router } from 'express'
import { orderController } from '../controllers/order.controller'

export const orderRoutes = Router()

// Mounted under /api/orders by the server, so these paths are relative.
orderRoutes.get('/', orderController.list)
orderRoutes.post('/', orderController.create)
orderRoutes.patch('/:id/status', orderController.updateStatus)
