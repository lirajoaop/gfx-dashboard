import { useCallback, useEffect, useState } from 'react'
import { ApiError, ordersApi } from '../services/api'
import type { CreateOrderInput, Order, OrderStatus } from '../types/order'

export type StatusFilterValue = OrderStatus | 'ALL'

function toMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : 'Erro inesperado. Tente novamente.'
}

/**
 * Owns every piece of state the orders screen needs: the list itself, the
 * active filter, and the loading/error flags for each async operation.
 * Components stay presentational.
 */
export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState<StatusFilterValue>('ALL')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await ordersApi.list(filter === 'ALL' ? undefined : filter)
      setOrders(data)
    } catch (err) {
      setError(toMessage(err))
      setOrders([])
    } finally {
      setIsLoading(false)
    }
  }, [filter])

  // Refetches whenever the filter changes, since fetchOrders depends on it.
  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders])

  /** Rethrows on failure so the form can show the error next to its fields. */
  const createOrder = useCallback(
    async (input: CreateOrderInput) => {
      await ordersApi.create(input)
      await fetchOrders()
    },
    [fetchOrders],
  )

  const updateOrderStatus = useCallback(
    async (id: string, status: OrderStatus) => {
      setUpdatingOrderId(id)
      setError(null)

      try {
        const updated = await ordersApi.updateStatus(id, status)

        setOrders((current) =>
          filter === 'ALL' || filter === updated.status
            ? current.map((order) => (order.id === updated.id ? updated : order))
            : // The order no longer matches the active filter, so drop it.
              current.filter((order) => order.id !== updated.id),
        )
      } catch (err) {
        setError(toMessage(err))
      } finally {
        setUpdatingOrderId(null)
      }
    },
    [filter],
  )

  return {
    orders,
    filter,
    setFilter,
    isLoading,
    error,
    updatingOrderId,
    createOrder,
    updateOrderStatus,
    refetch: fetchOrders,
  }
}
