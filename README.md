# Dashboard de Gestão de Pedidos

API REST em Node.js/TypeScript e dashboard em React para listar, criar e atualizar o status de pedidos.

## Stack

| Camada | Tecnologias |
| --- | --- |
| Backend | Node.js, TypeScript, Express 5, Prisma 6, Zod 4 |
| Banco | PostgreSQL 16 (via Docker) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose

## Como rodar

### 1. Banco de dados

Na raiz do projeto:

```bash
docker compose up -d
```

Sobe um PostgreSQL em `localhost:5432` (usuário `gfx`, senha `gfx`, banco `orders`).
Confirme que o container está `healthy`:

```bash
docker compose ps
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npx prisma migrate deploy   # cria as tabelas
npx prisma generate         # gera o Prisma Client tipado
npm run dev
```

API disponível em **http://localhost:3333** — a raiz lista os endpoints e `GET /health` confirma que o serviço está no ar.

### 3. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Interface disponível em **http://localhost:5173**.

## Variáveis de ambiente

**`backend/.env`** (referência em `backend/.env.example`)

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://gfx:gfx@localhost:5432/orders?schema=public` | conexão com o Postgres |
| `PORT` | `3333` | porta da API |

**Frontend** — opcional. Sem configuração, aponta para `http://localhost:3333`.

| Variável | Descrição |
| --- | --- |
| `VITE_API_URL` | URL base da API |

## API

Base: `http://localhost:3333/api`

### `GET /orders`

Lista os pedidos, mais recentes primeiro. Aceita filtro opcional por status.

```
GET /api/orders
GET /api/orders?status=PENDING
```

Status aceitos: `PENDING`, `DELIVERED`, `CANCELLED`.

### `POST /orders`

Cria um pedido. O `totalValue` é calculado pelo servidor e o status inicial é sempre `PENDING` — ambos são ignorados caso enviados no payload.

```json
{
  "customerName": "Maria Silva",
  "items": [{ "productName": "Teclado Mecânico", "quantity": 1, "price": 250.0 }]
}
```

Resposta `201 Created`:

```json
{
  "id": "770f3f76-21a8-479b-8cd4-6d75e77b667e",
  "customerName": "Maria Silva",
  "status": "PENDING",
  "totalValue": 250,
  "itemsCount": 1,
  "items": [
    {
      "id": "6c2a29fa-1f7a-49a9-aecd-579b3c332e81",
      "productName": "Teclado Mecânico",
      "quantity": 1,
      "price": 250
    }
  ],
  "createdAt": "2026-08-08T13:42:30.814Z"
}
```

### `PATCH /orders/:id/status`

Atualiza o status de um pedido.

```json
{ "status": "DELIVERED" }
```

### Erros

| Status | Quando |
| --- | --- |
| `400` | payload inválido — retorna a lista de campos com problema |
| `404` | pedido não encontrado |
| `500` | erro inesperado (detalhes ficam apenas no log do servidor) |

```json
{
  "message": "Validation failed",
  "issues": [{ "field": "items.0.quantity", "message": "quantity must be greater than 0" }]
}
```

## Organização do código

```
backend/src/
├── routes/        mapeia URL + verbo para o controller
├── controllers/   traduz HTTP: valida entrada, define status code
├── services/      regra de negócio (não conhece HTTP)
├── dtos/          schemas Zod: validação em runtime + tipos derivados
├── types/         contrato de resposta da API
├── middlewares/   tratamento centralizado de erros
├── errors/        AppError, que carrega o status HTTP
└── lib/           instância única do Prisma Client

frontend/src/
├── services/      única camada que conhece fetch/HTTP
├── hooks/         useOrders: dados, filtro, loading e erro
├── components/    apresentação (recebem props, não chamam a API)
├── types/         espelha o contrato da API
└── utils/         formatação de moeda
```

## Decisões técnicas

- **`Decimal` para valores monetários.** Ponto flutuante binário não representa decimais exatamente (`0.1 + 0.2 === 0.30000000000000004`), o que acumula divergência de centavos. As colunas usam `DECIMAL(10,2)` e a aritmética é feita com `Prisma.Decimal`; a conversão para `number` acontece apenas na borda da API.
- **DTOs separados dos modelos de persistência.** `CreateOrderDto` não expõe `totalValue` nem `status`, o que previne *mass assignment* e mantém o servidor como autoridade sobre esses campos.
- **Zod como fonte única.** O mesmo schema valida em runtime e, via `z.infer`, gera o tipo TypeScript — sem uma interface duplicada que possa divergir da validação.
- **Sem camada de repositório.** O Prisma Client já abstrai o acesso a dados; uma camada que apenas repassasse chamadas seria indireção sem ganho neste escopo. Justificaria-se com múltiplas fontes de dados ou com a necessidade de trocar de ORM.
- **Tratamento de erros centralizado.** Os services lançam `AppError` carregando o status; o middleware traduz para a resposta HTTP. Assim os services permanecem testáveis sem subir um servidor.
- **Estado de servidor gerenciado manualmente.** React Query traria cache e revalidação prontos e seria a escolha em um app real; neste escopo, o controle explícito de `loading` e `error` é suficiente e mais transparente.

## Limitações conhecidas

- Sem testes automatizados — a prioridade no tempo disponível foi cobrir os requisitos funcionais.
- O frontend confia no contrato da API por tipagem estática. O passo seguinte seria validar as respostas com Zod também no cliente.
- `cors()` está aberto por ser ambiente local; em produção a origem seria restringida por variável de ambiente.

## Sobre uso de IA

Usei o Claude Code como apoio durante o desenvolvimento, principalmente para revisar decisões de arquitetura e discutir trade-offs (por exemplo `Decimal` vs `Float` para valores monetários e a decisão de não criar uma camada de repositório). A modelagem, a implementação e as decisões técnicas são minhas.
