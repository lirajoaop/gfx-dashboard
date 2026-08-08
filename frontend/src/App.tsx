import { useState } from 'react'
import { CreateOrderModal } from './components/CreateOrderModal'
import { OrderTable } from './components/OrderTable'
import { StatusFilter } from './components/StatusFilter'
import { useOrders } from './hooks/useOrders'

export default function App() {
  const {
    orders,
    filter,
    setFilter,
    isLoading,
    error,
    updatingOrderId,
    createOrder,
    updateOrderStatus,
    refetch,
  } = useOrders()

  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-6 pt-10 pb-16">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gestão de Pedidos</h1>
          <p className="mt-1 text-sm text-slate-500">
            Acompanhe, crie e atualize o status dos pedidos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Novo pedido
        </button>
      </header>

      <StatusFilter value={filter} onChange={setFilter} disabled={isLoading} />

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium transition hover:bg-red-100"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Carregando pedidos...
        </p>
      ) : orders.length === 0 && !error ? (
        <p className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Nenhum pedido encontrado
          {filter !== 'ALL' && ' para este filtro'}.
        </p>
      ) : (
        <OrderTable
          orders={orders}
          updatingOrderId={updatingOrderId}
          onUpdateStatus={(id, status) => void updateOrderStatus(id, status)}
        />
      )}

      {isModalOpen && (
        <CreateOrderModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={createOrder}
        />
      )}
    </div>
  )
}
