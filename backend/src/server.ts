import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { errorHandler } from './middlewares/error.middleware'
import { orderRoutes } from './routes/order.routes'

const app = express()

// Wide open: local development only. Restrict by origin in production.
app.use(cors())
app.use(express.json())

// Entry point: describes what this API offers instead of a bare 404.
app.get('/', (_req, res) => {
  res.status(200).json({
    name: 'Orders API',
    endpoints: {
      health: 'GET /health',
      listOrders: 'GET /api/orders?status=PENDING|DELIVERED|CANCELLED',
      createOrder: 'POST /api/orders',
      updateStatus: 'PATCH /api/orders/:id/status',
    },
  })
})

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/api/orders', orderRoutes)

// Unmatched route: answer in JSON, like every other response of this API.
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` })
})

// Must be registered last: Express only reaches it after the routes.
app.use(errorHandler)

const port = Number(process.env.PORT) || 3333

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`)
})
