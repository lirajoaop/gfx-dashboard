import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { errorHandler } from './middlewares/error.middleware'
import { orderRoutes } from './routes/order.routes'

const app = express()

// Wide open: local development only. Restrict by origin in production.
app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

app.use('/api/orders', orderRoutes)

// Must be registered last: Express only reaches it after the routes.
app.use(errorHandler)

const port = Number(process.env.PORT) || 3333

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`)
})
