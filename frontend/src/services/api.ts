import type {
  ApiErrorBody,
  CreateOrderInput,
  Order,
  OrderStatus,
} from '../types/order'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333'

/** Carries a readable message already prepared for the UI. */
export class ApiError extends Error {
  readonly statusCode: number

  constructor(message: string, statusCode: number) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }
}

/** Turns the backend error body into a single readable sentence. */
function toReadableMessage(body: ApiErrorBody | null, statusCode: number): string {
  if (!body) {
    return `Erro inesperado ao comunicar com a API (HTTP ${statusCode}).`
  }

  if (body.issues && body.issues.length > 0) {
    return body.issues
      .map((issue) => `${issue.field}: ${issue.message}`)
      .join(' · ')
  }

  return body.message
}

/**
 * The only place in the app that knows about fetch, URLs and HTTP status.
 * Components and hooks deal with typed data or with ApiError.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    // fetch only rejects on network failure, never on a 4xx/5xx response.
    throw new ApiError(
      'Não foi possível conectar à API. Verifique se o servidor está rodando.',
      0,
    )
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null
    throw new ApiError(toReadableMessage(body, response.status), response.status)
  }

  return (await response.json()) as T
}

export const ordersApi = {
  list(status?: OrderStatus): Promise<Order[]> {
    const query = status ? `?status=${status}` : ''
    return request<Order[]>(`/api/orders${query}`)
  },

  create(input: CreateOrderInput): Promise<Order> {
    return request<Order>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },

  updateStatus(id: string, status: OrderStatus): Promise<Order> {
    return request<Order>(`/api/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },
}
