import type { Order, OrderStatus } from '../types/order'
import { formatCurrency } from '../utils/format'
import { StatusBadge } from './StatusBadge'

interface OrderTableProps {
  orders: Order[]
  updatingOrderId: string | null
  onUpdateStatus: (id: string, status: OrderStatus) => void
}

const TH = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500'
const TD = 'px-4 py-3 align-middle'

export function OrderTable({
  orders,
  updatingOrderId,
  onUpdateStatus,
}: OrderTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full border-collapse text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className={TH}>Cliente</th>
            <th className={TH}>Status</th>
            <th className={`${TH} text-right`}>Itens</th>
            <th className={`${TH} text-right`}>Valor total</th>
            <th className={`${TH} text-right`}>Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {orders.map((order) => {
            const isUpdating = updatingOrderId === order.id

            return (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className={TD}>
                  <span className="font-semibold">{order.customerName}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {order.items.map((item) => item.productName).join(', ')}
                  </span>
                </td>
                <td className={TD}>
                  <StatusBadge status={order.status} />
                </td>
                <td className={`${TD} text-right tabular-nums`}>
                  {order.itemsCount}
                </td>
                <td className={`${TD} text-right font-medium tabular-nums`}>
                  {formatCurrency(order.totalValue)}
                </td>
                <td className={`${TD} text-right`}>
                  {order.status === 'PENDING' ? (
                    <div className="inline-flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => onUpdateStatus(order.id, 'DELIVERED')}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isUpdating ? 'Salvando...' : 'Marcar como entregue'}
                      </button>
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => onUpdateStatus(order.id, 'CANCELLED')}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Sem ações disponíveis
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
