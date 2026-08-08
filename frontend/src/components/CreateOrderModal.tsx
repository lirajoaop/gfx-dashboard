import { useState, type FormEvent } from 'react'
import type { CreateOrderInput } from '../types/order'
import { formatCurrency } from '../utils/format'

/** Inputs are kept as strings so the fields can be empty while typing. */
interface ItemFormState {
  productName: string
  quantity: string
  price: string
}

const EMPTY_ITEM: ItemFormState = { productName: '', quantity: '1', price: '' }

const LABEL = 'text-xs text-slate-500'
const INPUT =
  'rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100'
const GHOST_BUTTON =
  'rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-50'

interface CreateOrderModalProps {
  onClose: () => void
  onSubmit: (input: CreateOrderInput) => Promise<void>
}

export function CreateOrderModal({ onClose, onSubmit }: CreateOrderModalProps) {
  const [customerName, setCustomerName] = useState('')
  const [items, setItems] = useState<ItemFormState[]>([{ ...EMPTY_ITEM }])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function updateItem(index: number, patch: Partial<ItemFormState>) {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    )
  }

  // Preview only. The authoritative total is calculated by the backend.
  const previewTotal = items.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        customerName: customerName.trim(),
        items: items.map((item) => ({
          productName: item.productName.trim(),
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível criar o pedido.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-10 flex items-center justify-center bg-slate-900/50 p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-order-title"
      onClick={onClose}
    >
      {/* Stops the click from bubbling to the overlay and closing the modal. */}
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <h2 id="create-order-title" className="text-lg font-semibold">
            Novo pedido
          </h2>
          <button type="button" className={GHOST_BUTTON} onClick={onClose}>
            Fechar
          </button>
        </header>

        <form className="flex flex-col gap-5 p-6" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5">
            <span className={LABEL}>Nome do cliente</span>
            <input
              className={INPUT}
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Maria Silva"
              autoFocus
            />
          </label>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className={LABEL}>Itens</span>
              <button
                type="button"
                className={GHOST_BUTTON}
                onClick={() =>
                  setItems((current) => [...current, { ...EMPTY_ITEM }])
                }
              >
                + Adicionar item
              </button>
            </div>

            {items.map((item, index) => (
              <div key={index} className="flex flex-wrap items-end gap-3">
                <label className="flex min-w-40 flex-1 flex-col gap-1.5">
                  <span className={LABEL}>Produto</span>
                  <input
                    className={INPUT}
                    value={item.productName}
                    onChange={(event) =>
                      updateItem(index, { productName: event.target.value })
                    }
                    placeholder="Teclado Mecânico"
                  />
                </label>

                <label className="flex w-24 flex-col gap-1.5">
                  <span className={LABEL}>Qtd.</span>
                  <input
                    className={INPUT}
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(event) =>
                      updateItem(index, { quantity: event.target.value })
                    }
                  />
                </label>

                <label className="flex w-28 flex-col gap-1.5">
                  <span className={LABEL}>Preço</span>
                  <input
                    className={INPUT}
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.price}
                    onChange={(event) =>
                      updateItem(index, { price: event.target.value })
                    }
                    placeholder="250.00"
                  />
                </label>

                <button
                  type="button"
                  className={`${GHOST_BUTTON} h-9`}
                  disabled={items.length === 1}
                  title={
                    items.length === 1
                      ? 'O pedido precisa de pelo menos 1 item'
                      : 'Remover item'
                  }
                  onClick={() =>
                    setItems((current) => current.filter((_, i) => i !== index))
                  }
                >
                  Remover
                </button>
              </div>
            ))}
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <span className="text-sm text-slate-500">
              Total estimado:{' '}
              <strong className="text-slate-900">
                {formatCurrency(previewTotal)}
              </strong>
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Criando...' : 'Criar pedido'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
