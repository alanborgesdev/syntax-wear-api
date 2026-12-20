# Copilot Instructions - Syntax Wear API

## Visão Geral do Projeto

API REST em **Node.js + Fastify + TypeScript** para o e-commerce Syntax Wear. Stack: Fastify, Prisma ORM, PostgreSQL (Supabase), JWT auth, Zod validation. Arquitetura em camadas: routes → controllers → services → Prisma.

## Arquitetura e Padrões

### Estrutura de Camadas (Obrigatória)
```
routes/       → Registro de rotas + schemas OpenAPI (Fastify schema)
controllers/  → Validação Zod + chamada de serviços + resposta HTTP
services/     → Lógica de negócio + acesso ao Prisma
```

**Exemplo de fluxo completo:**
- `auth.routes.ts` registra POST /auth/register com schema OpenAPI
- `auth.controller.ts` valida body com `registerSchema` (Zod), chama `registerUser`, retorna JWT
- `auth.service.ts` verifica email único, hash bcrypt, cria user no Prisma

### Validação com Zod
- **SEMPRE** use Zod schemas em `utils/validators.ts` nos controllers
- Parse com `.parse()` (lança ZodError capturado pelo error handler)
- Exemplo: `registerSchema.parse(request.body as RegisterRequest)`

### Convenções de Código

**Slugs automáticos:**
```typescript
body.slug = slugify(body.name, { lower: true, strict: true, locale: "pt" });
```

**Soft deletes:** Use `active: false` em vez de deletar registros (ver `products.service.ts:deleteProduct`)

**Erros em serviços:** Lance mensagens em português. O error handler global responde 400 para `ZodError`/validação Fastify, mas erros genéricos de serviço viram 500; controllers devem tratar explicitamente erros conhecidos que exigem outro status.

**Paginação padrão:** `page=1, limit=10` (ver `products.service.ts:getProducts`)

**Filtros Prisma:** Use `where.OR` para busca multi-campo, `mode: "insensitive"` para case-insensitive

## Configuração e Desenvolvimento

### Comandos Essenciais
```bash
npm run dev              # Dev server com tsx watch
npm run prisma:migrate   # Aplicar migrations (cria nova migration)
npm run prisma:studio    # UI visual do banco de dados
npm run prisma:seed      # Popular banco com dados iniciais
```

### Autenticação JWT
- Secret em `process.env.JWT_SECRET`
- Middleware `authenticate` em `middlewares/auth.middlewares.ts` usa `request.jwtVerify()`
- Token gerado via `request.server.jwt.sign({ userId })`
- Aplicar com `fastify.addHook("onRequest", authenticate)` nas rotas protegidas

### Prisma Schema Atual
- **User**: Role enum (USER/ADMIN), cpf/phone opcionais, bcrypt password hash, relação opcional com pedidos
- **Product**: colors/sizes/images como Json, slug único, soft delete via `active`, `categoryId` obrigatório, relação com itens de pedido
- **Category**: name, slug único, description opcional, soft delete via `active`, relação `products`
- **Order**: user opcional, total Decimal, `shippingAddress` Json, `paymentMethod`, status `OrderStatus` (PENDING, PAID, SHIPPED, DELIVERED, CANCELLED; default PENDING) e `active` (default true)
- **OrderItem**: relação com pedido e produto, preço Decimal, quantity, size opcional e data de criação

### Categorias Implementadas
- Rotas em `src/routes/categories.routes.ts`, controllers em `src/controllers/categories.controller.ts` e lógica em `src/services/categories.service.ts`
- `GET /categories`: lista somente categorias ativas; aceita `page`, `limit` e busca por nome (`search`, case-insensitive)
- `GET /categories/:id`: busca categoria pelo ID
- `POST /categories`: recebe `name`, `active` e `description` opcional; gera o slug automaticamente e valida unicidade
- `PUT /categories/:id`: atualiza `name`, `description` e/ou `active`; exige ao menos um campo e regenera o slug quando o nome muda
- `DELETE /categories/:id`: soft delete; desativa a categoria e seus produtos em uma transação
- As rotas declaram `bearerAuth` no OpenAPI, mas o `fastify.addHook("onRequest", authenticate)` em `categoryRoutes` está comentado; autenticação não é aplicada atualmente nessas rotas

### Pedidos Implementados (Parcial)
- `GET /orders` lista pedidos com paginação (`page`, `limit`), status, `userId` e intervalo de datas (`startDate`, `endDate`); ordena do mais recente para o mais antigo
- Cada pedido listado inclui itens com produto e dados básicos do usuário, sem expor o hash da senha
- `GET /orders/:id` inclui itens, produto, categoria e dados básicos do usuário; retorna 404 quando o pedido não existe
- `POST /orders` aceita `userId` opcional, valida produto/estoque/tamanho, calcula o total e cria pedido/itens com baixa de estoque em transação
- `PUT /orders/:id` permite atualizar `status` e/ou `shippingAddress`; os itens não podem ser alterados
- `DELETE /orders/:id` altera somente `status` para `CANCELLED`; mantém pedido/itens, não restaura estoque e retorna 200 com mensagem
- `Order.active` continua no schema e os GETs/PUT filtram `active: true`, mas DELETE não altera esse campo; registros que já estejam inativos permanecem ocultos
- As rotas declaram `bearerAuth` no OpenAPI, mas o `fastify.addHook("onRequest", authenticate)` em `orderRoutes` está comentado; atualmente GET, POST, PUT e DELETE não exigem JWT
- Como não há filtro de autorização por usuário/role, qualquer pessoa que consiga chamar as rotas pode consultar/alterar/cancelar qualquer pedido enquanto o hook permanecer desativado

## Integrações Planejadas

### Supabase (docs/PRD-backend.md)
- **Storage:** Upload de imagens de produto (gravar URLs em `Product.images`)
- **CEP:** Integrar viaCEP em POST /shipping/calc para calcular frete
- **Newsletter:** Criar model Subscription (email único)

### Pagamentos
- Criar Order com `status: "PENDING"`, integrar gateway (Stripe/Pagar.me), webhook atualiza para "PAID"

## Testes (Planejado - Vitest)
- **Unit:** Validação CPF, cálculo de totais, filtros/paginação
- **Integration:** Auth endpoints, GET/POST products, POST orders (mock gateway)
- Ainda não há dependência/script de testes nem arquivos de teste no projeto; adicionar e executar testes de pedidos continua pendente

## OpenAPI/Swagger
- Docs em `http://localhost:3000/api-docs` (Scalar UI)
- Schemas inline em routes com tags, description, body, response, security
- Exemplo em `products.routes.ts` e `auth.routes.ts`

## Problemas Comuns

**"Token inválido ou expirado":** Verificar `JWT_SECRET` no `.env` e presença do header `Authorization: Bearer <token>`

**Slug duplicado:** Auto-gerado via slugify do `name`, mas pode conflitar - adicionar sufixo numérico se necessário

**Zod vs Fastify validation:** Preferir Zod em controllers; Fastify schema é só para documentação OpenAPI

**Decimal vs Number:** Prisma retorna `Decimal` para price/total - converter com `Number()` ou usar métodos do `decimal.js`

## Próximos Passos (Roadmap)
1. Reativar autenticação efetiva nas rotas de pedidos (hook atualmente comentado) e definir autorização por papel/dono
2. Alinhar o uso do campo `Order.active` com o cancelamento por status
3. Implementar autenticação/autorização adequada às rotas de categorias e CRUD administrativo de usuários
4. Upload de imagens para Supabase Storage
5. Endpoint POST /shipping/calc (viaCEP integration)
6. Testes com Vitest
