import type { StatusFilterValue } from '../hooks/useOrders'
import { ORDER_STATUSES, STATUS_LABELS } from '../types/order'

interface StatusFilterProps {
  value: StatusFilterValue
  onChange: (value: StatusFilterValue) => void
  disabled?: boolean
}

const OPTIONS: { value: StatusFilterValue; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  ...ORDER_STATUSES.map((status) => ({
    value: status as StatusFilterValue,
    label: STATUS_LABELS[status],
  })),
]

export function StatusFilter({ value, onChange, disabled }: StatusFilterProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filtrar pedidos por status"
    >
      {OPTIONS.map((option) => {
        const isActive = value === option.value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
              isActive
                ? 'border-blue-600 bg-blue-600 font-medium text-white'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
