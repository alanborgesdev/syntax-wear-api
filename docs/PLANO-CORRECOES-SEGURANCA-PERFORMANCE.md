# 📊 PLANO DE CORREÇÕES - SEGURANÇA, PERFORMANCE E MANUTENIBILIDADE
## API Syntax Wear (Node.js + Fastify + TypeScript + PostgreSQL)

**Data de análise original:** 02 de dezembro de 2025  
**Última auditoria do estado real do código:** 22 de dezembro de 2026  
**Total de issues identificados:** 30  
**Itens do checklist principal:** 24  
**Itens totalmente resolvidos:** 5 ✅  
**Itens parcialmente resolvidos:** 5 ⚠️  
**Itens pendentes:** 13 ❌  
**Itens não aplicáveis no modelo atual:** 1 ⚪  
**Severidade Crítica pendente:** 2 🔴  
**Severidade Alta pendente:** 4 🟠  
**Severidade Média pendente:** 12 🟡  
**Severidade Baixa pendente:** 1 🟢

---

## 🔎 AUDITORIA REALIZADA EM 22/12/2026

Esta seção registra o estado confirmado no código atual.

| Item | Status confirmado | Evidência no código |
|---|---|---|
| 1.1 Credenciais expostas | ⚠️ PARCIAL | `.env.example` usa placeholders e `.env` está no `.gitignore`, mas rotações de `DATABASE_URL`/`JWT_SECRET` e limpeza do histórico Git não podem ser confirmadas apenas pelo código |
| 1.2 Autenticação comentada | ✅ CORRIGIDO | Todos os pedidos exigem autenticação; criação, atualização e exclusão de produtos/categorias exigem autenticação e papel `ADMIN` |
| 1.3 Hash da senha na resposta | ✅ CORRIGIDO | `registerUser` usa Prisma `select` sem `password`; `loginUser` remove o hash antes de retornar |
| 1.4 Autorização em pedidos | ✅ CORRIGIDO | Listagens são limitadas ao dono; consulta, atualização e cancelamento verificam proprietário ou ADMIN; criação usa o usuário autenticado e rejeita `userId` de terceiros |
| 1.5 N+1 em pedidos | ⚠️ PARCIAL | Não há consulta Prisma dentro de loop por pedido/item; a listagem agora seleciona apenas `id`, `name` e `slug` dos produtos relacionados. Falta confirmar a quantidade de SQL executada no ambiente |
| 2.1 Rate limiting | ❌ PENDENTE | Nenhum plugin `@fastify/rate-limit` ou configuração equivalente |
| 2.2 Índices Prisma | ❌ PENDENTE | Os modelos não possuem nenhuma declaração `@@index` |
| 2.3 Cache Redis | ❌ PENDENTE | Não há Redis, `ioredis` ou cache implementado |
| 3.1 CORS restrito | ❌ PENDENTE | CORS usa `origin: true`, aceitando qualquer origem |
| 3.2 HTTPS/HSTS | ❌ PENDENTE | Não há HTTPS enforcement ou HSTS; a aplicação inicia diretamente com `fastify.listen` |
| 3.3 Serializers de log | ✅ CORRIGIDO | Logger remove body e headers da serialização de request/response, redige campos sensíveis e sanitiza mensagens/stack de erro |
| 3.4 Sanitização de endereço | ⚠️ PARCIAL | Existem validações básicas no Zod, mas não há limites máximos nem `trim()` em todos os campos |
| 3.5 Proteção CSRF | ⚪ NÃO APLICÁVEL NO MODELO ATUAL | A API autentica por JWT no header `Authorization: Bearer`; não usa cookie de autenticação enviado automaticamente pelo navegador |
| 3.6 Limites em arrays | ❌ PENDENTE | `colors`, `sizes` e `images` não têm `.max()` |
| 4.1 Paginação por cursor | ❌ PENDENTE | Produtos, categorias e pedidos continuam usando `skip/take` por página |
| 4.2 Compressão | ❌ PENDENTE | Não há `@fastify/compress` |
| 5.1 Uso de `any` | ❌ PENDENTE | Existem filtros/ordenadores tipados com `any` em `products.service.ts` e uso de `as any` em JSON |
| 5.2 Duplicação de slug | ✅ CORRIGIDO | Produtos e categorias usam `generateSlug` de `src/utils/slug.ts`, preservando o locale de cada entidade |
| 5.3 Logging estruturado | ⚠️ PARCIAL | Existem logger e serializers do Fastify, mas ainda há `console.error` em services e falta padronização de contexto/requestId |
| 5.4 Testes | ❌ PENDENTE | Não há Vitest, script `test` ou arquivos de teste |
| 5.5 Tratamento de erros | ❌ PENDENTE | O handler 500 retorna `debug: error.message` |
| 5.6 Variáveis de ambiente | ⚠️ PARCIAL | `.env.example` existe, mas não há schema Zod nem configuração central `src/config/env.ts` |
| 5.7 Schemas Zod/Fastify | ❌ PENDENTE | Os schemas continuam duplicados |
| 6.1 Dependências vulneráveis | ❌ PENDENTE | Não há script/auditoria recente de `npm audit`; o plano não reflete as versões reais do `package.json` |

### ✅ Itens já confirmados independentemente deste checklist
- Endpoint `/health` implementado em `src/app.ts`
- Soft delete de produtos e categorias implementado
- Criação de pedidos e baixa de estoque executadas em transação Prisma
- Listagens de produtos e categorias usam queries contadas em paralelo
- `.env` está excluído pelo `.gitignore` e `.env.example` não contém valores reais

---

## ✅ Atualização consolidada em 22/12/2026

### Melhorias já realizadas

| Área | Implementação confirmada |
|---|---|
| Autenticação | Todas as rotas de pedidos usam `authenticate`; criação, atualização e exclusão de produtos/categorias usam `authenticate` + `requireAdmin` |
| Autorização de pedidos | Listagem limitada ao usuário; consulta, atualização e cancelamento verificam dono ou `ADMIN`; criação deriva o usuário autenticado |
| Dados sensíveis | Registro e login não retornam o campo `password`; CPF, telefone e email de usuários só são devolvidos conforme os retornos previstos |
| Slugs | `src/utils/slug.ts` centraliza a geração de slugs para produtos e categorias |
| Logging | Fastify usa redact/serializers para ocultar body, autorização, cookies e detalhes internos de erros |
| Healthcheck | Existe `GET /health` |
| Integridade de pedidos | Criação de pedido, validação de estoque e baixa de estoque usam transação Prisma |
| Transações e consultas | Categoria/produto usam soft delete; listagens de produtos/categorias usam consulta paginada com contagem |

Os itens acima correspondem principalmente aos commits `850ed43`, `4ae9095` e `2588772`, além das implementações anteriores de pedidos.

### 🚨 Lacunas críticas que ainda bloqueiam um deploy seguro

1. **Credenciais e histórico Git**
   - Rotacionar `DATABASE_URL` e `JWT_SECRET`.
   - Atualizar o ambiente de produção.
   - Confirmar que o `.env` nunca foi versionado e limpar o histórico Git, caso credenciais reais tenham sido expostas.
   - Aplicação não valida `JWT_SECRET`; pode iniciar com uma chave ausente ou fraca.

2. **Rate limiting ausente**
   - Login, registro e criação de pedidos não têm limite de requisições.
   - É uma pendência crítica para força bruta em autenticação, spam e abuso de APIs públicas.

3. **Sem cobertura automatizada**
   - Não existe Vitest nem arquivos `*.test.ts`/`*.spec.ts`.
   - Não há comando `test` nem pipeline com validação automática.

4. **CORS excessivamente aberto**
   - `origin: true` aceita origens não autorizadas.
   - Deve ser substituído por lista explícita de origens por ambiente.

5. **Resposta de erro ainda expõe detalhes internos**
   - `error.middleware.ts` devolve `debug: error.message` em respostas 500.
   - Em produção, isso pode revelar nomes de arquivos, consultas, estrutura interna ou detalhes de dependências.

6. **Variáveis de ambiente sem validação**
   - Não existe `src/config/env.ts` nem schema Zod para `JWT_SECRET`, `DATABASE_URL`, `PORT` e `NODE_ENV`.
   - Falhas de configuração devem impedir a inicialização.

7. **Índices e auditoria de dependências pendentes**
   - O schema Prisma não possui `@@index` para campos filtrados/ordenados.
   - Não há registro recente de `npm audit` nem script de auditoria no `package.json`.

### Lacunas altas adicionais

- HTTPS/HSTS para produção ainda não foi configurado.
- Compressão de respostas não foi instalada.
- Cache Redis não foi implementado.
- Paginação continua baseada em `OFFSET`.
- Entradas Zod precisam de limites de tamanho em endereços e arrays de produto.
- Tipos `any` ainda existem em filtros/ordenação.
- Schemas Zod/Fastify continuam duplicados.
- Não há CI/CD com testes, build e auditoria de segurança.

---

## 🔴 1. PROBLEMAS CRÍTICOS DE SEGURANÇA

### 1.2 **AUTENTICAÇÃO COMENTADA** ✅ **CORRIGIDO — CRÍTICO**

**Arquivos:**
- `src/routes/products.routes.ts` (linha 6)
- `src/routes/categories.routes.ts` (linha 5)
- `src/routes/orders.routes.ts` (linha 5)

**Correção aplicada:** o middleware `authenticate` agora protege todas as rotas de pedidos. Produtos e categorias mantêm suas rotas de consulta públicas e protegem POST, PUT e DELETE com `authenticate` + `requireAdmin`.

```typescript
fastify.addHook("onRequest", authenticate); // ✅ ATIVO EM PEDIDOS
```

**Risco:**
- Qualquer pessoa pode criar/editar/deletar produtos e categorias
- Listar todos os pedidos sem autenticação
- Ver dados de usuários em pedidos (CPF, telefone, email)
- Cancelar pedidos de outros usuários

**Ação necessária:**
1. **DESCOMENTAR imediatamente** o middleware em:
   - `products.routes.ts`: POST, PUT, DELETE devem exigir auth + role ADMIN
   - `categories.routes.ts`: POST, PUT, DELETE devem exigir auth + role ADMIN
   - `orders.routes.ts`: Todas as rotas devem exigir autenticação

---

### 1.3 **SENHAS RETORNADAS NA RESPOSTA** ✅ **CORRIGIDO — ALTO**

**Arquivo:** `src/services/auth.service.ts` (linhas 30, 46)

**Correção aplicada:** `registerUser` usa um `select` explícito sem o campo `password`. `loginUser` valida o hash bcrypt e remove o campo antes de retornar o usuário:

```typescript
return newUser; // ❌ Inclui campo password com hash bcrypt
return user; // ❌ Inclui campo password com hash bcrypt
```

Isso é enviado ao cliente em `auth.controller.ts`:
```typescript
reply.status(201).send({ user, token }); // ❌ Expõe hash da senha
```

**Risco:**
- Hashes bcrypt podem ser atacados offline (rainbow tables, força bruta)
- Exposição desnecessária de dados sensíveis

**Ação necessária:**
```typescript
// auth.service.ts
export const registerUser = async (payload: RegisterRequest) => {
  // ... código de criação ...
  
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

// Ou usar Prisma select:
const newUser = await prisma.user.create({
  data: { ... },
  select: {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    role: true,
    createdAt: true
    // ❌ NÃO incluir password
  }
});
```

---

### 1.4 **FALTA DE VALIDAÇÃO DE AUTORIZAÇÃO EM PEDIDOS** ✅ **CORRIGIDO — ALTO**

**Arquivo:** `src/services/orders.service.ts` (funções `getOrderById`, `updateOrder`, `deleteOrder`)

**Correção aplicada:** Os serviços de pedidos verificam a identidade autenticada e o papel atual do usuário no banco. Usuários comuns só listam seus pedidos e só consultam, atualizam ou cancelam pedidos próprios. Administradores podem consultar e gerenciar pedidos de todos os usuários. Na criação, o `userId` é derivado do usuário autenticado; usuários comuns não podem criar pedidos em nome de terceiros.

**Risco:** Quebra de privacidade e integridade de dados.

**Respostas:** requisições sem permissão retornam HTTP 403; pedidos inexistentes retornam HTTP 404.

---

### 1.5 **N+1 QUERIES EM LISTAGEM DE PEDIDOS** ⚠️ **EM VERIFICAÇÃO**

**Arquivo:** `src/services/orders.service.ts` (linhas 22-46)

**Auditoria:** `getOrders` executa `findMany` e `count` em paralelo e não faz consultas dentro de loops por pedido ou item. O uso de `include` no Prisma, por si só, não prova N+1; a estratégia interna pode variar conforme versão/configuração. A listagem não inclui `category`. O `product: true` carregava todos os campos do produto sem necessidade para a resposta documentada.

**Otimização aplicada:** a listagem mantém os itens e o usuário, mas seleciona apenas `id`, `name` e `slug` do produto relacionado. A busca detalhada do pedido continua incluindo a categoria.

**Validação pendente:** habilitar temporariamente logging de queries em ambiente local e verificar o número de consultas de `GET /orders`; não registrar nem compartilhar parâmetros que possam conter dados pessoais.

---

## 🟠 2. PROBLEMAS ALTOS DE SEGURANÇA

### 2.1 **AUSÊNCIA DE RATE LIMITING** ⚠️ **ALTO**

**Arquivo:** `src/app.ts`  
**Descrição:** Não há rate limiting implementado em nenhuma rota.

**Risco:**
- **Ataques de força bruta** em `/auth/register` e `/auth/signin`
- **DoS (Denial of Service)** via requisições massivas
- **Scraping de dados** de produtos/categorias sem limitação
- **Spam de pedidos** falsos no endpoint `POST /orders`

**Ação necessária:**
```typescript
// Adicionar em src/app.ts
import rateLimit from '@fastify/rate-limit';

fastify.register(rateLimit, {
  max: 100, // máximo de requisições
  timeWindow: '15 minutes', // janela de tempo
  allowList: ['127.0.0.1'], // IPs confiáveis
  redis: redisClient // usar Redis em produção
});

// Rate limit específico para auth
fastify.register(rateLimit, {
  max: 5,
  timeWindow: '15 minutes',
  allowList: [],
  nameSpace: 'auth-'
}, { prefix: '/auth' });
```

**Instalar:** `npm install @fastify/rate-limit`

---

### 2.2 **AUSÊNCIA DE ÍNDICES NO BANCO DE DADOS** ⚠️ **ALTO**

**Arquivo:** `prisma/schema.prisma`

**Descrição:** Faltam índices em campos frequentemente filtrados:

**Campos sem índices:**
- `Product.categoryId` (FK, usado em WHERE)
- `Product.active` (filtro comum)
- `Product.price` (range queries)
- `Product.slug` (já tem `@unique`, ok)
- `Order.status` (filtro comum)
- `Order.userId` (FK, usado em WHERE)
- `Order.createdAt` (range queries, ordenação)
- `OrderItem.orderId` (FK)
- `OrderItem.productId` (FK)
- `Category.active` (filtro comum)

**Impacto:**
- Full table scan em queries com WHERE/ORDER BY
- Latência crescente conforme dados aumentam
- CPU do banco sobrecarregado

**Ação necessária:**
```prisma
model Product {
  // ... campos existentes
  @@index([categoryId])
  @@index([active])
  @@index([price])
  @@index([createdAt])
}

model Order {
  // ... campos existentes
  @@index([status])
  @@index([userId])
  @@index([createdAt])
}

model OrderItem {
  // ... campos existentes
  @@index([orderId])
  @@index([productId])
}

model Category {
  // ... campos existentes
  @@index([active])
}
```

Executar: `npm run prisma:migrate`

---

### 2.3 **AUSÊNCIA DE CACHE** ⚠️ **ALTO**

**Arquivos:** Todos os services

**Descrição:** Não há implementação de cache em:
- Listagem de produtos (rota mais acessada)
- Listagem de categorias
- Detalhes de produto individual
- Detalhes de categoria

**Impacto:**
- Cada requisição bate no banco de dados
- Latência desnecessária (50-200ms por query)
- Sobrecarga no PostgreSQL em alta concorrência

**Ação necessária:**
```typescript
// Adicionar Redis
import { Redis } from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

// Em products.service.ts - getProducts
export const getProducts = async (filter: ProductFilters) => {
  const cacheKey = `products:${JSON.stringify(filter)}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const result = await prisma.product.findMany({ ... });
  
  await redis.setex(cacheKey, 300, JSON.stringify(result)); // 5min TTL
  return result;
};
```

**Instalar:** `npm install ioredis @types/ioredis`

---

## 🟡 3. PROBLEMAS MÉDIOS DE SEGURANÇA

### 3.1 **CORS CONFIGURADO COMO `origin: true`** ⚠️ **MÉDIO**

**Arquivo:** `src/app.ts` (linha 21)

**Estado atual:** O CORS aceita qualquer origem e permite credenciais:

```typescript
fastify.register(cors, {
    origin: true,
    credentials: true,
});
```

**Risco:** qualquer origem pode fazer chamadas à API; esse comportamento não substitui proteção CSRF.

**Ação necessária:** restringir `origin` às origens legítimas do frontend em uma etapa própria de correção do CORS.

---

### 3.2 **AUSÊNCIA DE HTTPS ENFORCEMENT** ⚠️ **MÉDIO**

**Arquivo:** `src/app.ts`

**Descrição:** O servidor roda em HTTP puro (`http://localhost:3000`). Não há redirect automático para HTTPS ou configuração HSTS.

**Risco:**
- Tokens JWT trafegam em texto claro
- Credenciais de login podem ser interceptadas (man-in-the-middle)
- Cookies/sessões vulneráveis a eavesdropping

**Ação necessária:**
```typescript
// Em produção, usar HTTPS + HSTS
if (process.env.NODE_ENV === 'production') {
  fastify.register(helmet, {
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  });
}
```

---

### 3.3 **LOGS COM INFORMAÇÕES SENSÍVEIS** ✅ **CORRIGIDO — MÉDIO**

**Arquivo:** `src/app.ts` (linha 11)

**Correção aplicada em `src/app.ts`:** os serializers de request registram somente método e caminho sem query string; os serializers de response registram somente o status HTTP. Body e headers de autenticação/cookies são redigidos, e erros são serializados sem mensagem ou primeira linha do stack, que poderiam conter dados sensíveis.

---

### 3.4 **AUSÊNCIA DE INPUT SANITIZATION EM CAMPOS JSON** ⚠️ **MÉDIO**

**Arquivo:** `src/services/orders.service.ts` (linha 125)

**Descrição:** O campo `shippingAddress` é salvo como JSON sem sanitização:

```typescript
shippingAddress: data.shippingAddress as any, // ❌ Pode conter scripts maliciosos
```

**Risco:** 
- XSS (Cross-Site Scripting) se o endereço for renderizado em frontend sem escape
- Injeção de caracteres especiais que podem quebrar JSON parsing

**Ação necessária:**
- Validar e sanitizar strings no Zod schema:
```typescript
street: z.string().min(1).max(200).trim(),
```
- Usar biblioteca `DOMPurify` ou `xss` no frontend ao renderizar

---

### 3.5 **PROTEÇÃO CSRF — NÃO APLICÁVEL AO MODELO ATUAL**

**Estado atual:** A autenticação usa JWT enviado explicitamente no header `Authorization: Bearer`, e a API não define nem lê cookies de autenticação. O navegador não anexa esse token automaticamente a requisições cross-site, portanto o fluxo atual não depende de proteção CSRF por token.

**Decisão:** Não instalar `@fastify/csrf-protection` neste momento. Reavaliar esta etapa se a autenticação passar a usar cookies ou outro mecanismo de credenciais enviado automaticamente pelo navegador.

---

### 3.6 **FALTA DE LIMITES EM ARRAYS DE ENTRADA** ⚠️ **MÉDIO**

**Arquivo:** `src/utils/validators.ts`

**Descrição:** Arrays em `createProductSchema` não têm limite de tamanho:

```typescript
colors: z.array(z.string()).optional(), // ❌ Pode ter 10.000 cores
images: z.array(z.string()).optional(), // ❌ Pode ter 1.000 imagens
```

**Impacto:**
- Atacante pode enviar arrays massivos, travando o servidor
- JSON parsing pode consumir memória excessiva
- DoS via payload gigante

**Ação necessária:**
```typescript
colors: z.array(z.string()).max(10, "Máximo 10 cores").optional(),
images: z.array(z.string().url()).max(20, "Máximo 20 imagens").optional(),
sizes: z.array(z.string()).max(10, "Máximo 10 tamanhos").optional(),
```

---

## ⚡ 4. PROBLEMAS DE PERFORMANCE

### 4.1 **PAGINAÇÃO INEFICIENTE COM `OFFSET`** ⚠️ **MÉDIO**

**Arquivos:**
- `src/services/products.service.ts` (linha 38)
- `src/services/categories.service.ts` (linha 19)
- `src/services/orders.service.ts` (linha 26)

**Descrição:**
```typescript
const skip = (Number(page) - 1) * Number(limit);
```

**Impacto:**
- `OFFSET` em SQL é ineficiente para páginas altas (página 100 = pular 990 registros)
- Quanto maior a página, mais lento fica
- Cursor-based pagination seria mais eficiente

**Ação necessária:**
Implementar cursor-based pagination:
```typescript
// Usar lastId em vez de page
const products = await prisma.product.findMany({
  take: limit,
  skip: 1, // pular o cursor
  cursor: lastId ? { id: lastId } : undefined,
  orderBy: { id: 'asc' }
});
```

---

### 4.2 **AUSÊNCIA DE COMPRESSÃO DE RESPOSTA** ⚠️ **MÉDIO**

**Arquivo:** `src/app.ts`

**Descrição:** Não há compressão gzip/brotli nas respostas HTTP.

**Impacto:**
- Listagens grandes (100 produtos) podem ter 200KB+ de payload
- Desperdício de bandwidth
- Latência alta em redes lentas

**Ação necessária:**
```typescript
import compress from '@fastify/compress';

fastify.register(compress, {
  global: true,
  threshold: 1024, // comprimir se > 1KB
  encodings: ['gzip', 'deflate']
});
```

**Instalar:** `npm install @fastify/compress`

---

## 🛠️ 5. PROBLEMAS DE MANUTENIBILIDADE

### 5.1 **USO EXCESSIVO DE `any`** ⚠️ **ALTO**

**Arquivos:**
- `src/services/products.service.ts` (linha 7)
- `src/services/categories.service.ts` (linha 6)
- `src/services/orders.service.ts` (linhas 9, 125, 173)

**Descrição:**
```typescript
const where: any = {}; // ❌ Perde type safety
shippingAddress: data.shippingAddress as any, // ❌ Bypass de tipos
```

**Impacto:**
- TypeScript não detecta erros em tempo de desenvolvimento
- Refatorações arriscadas (não sabe onde tipos são usados)
- Bugs em runtime que poderiam ser prevenidos

**Ação necessária:**
```typescript
import { Prisma } from '@prisma/client';

const where: Prisma.ProductWhereInput = {};
const orderBy: Prisma.ProductOrderByWithRelationInput = {};

// Para Json fields
shippingAddress: data.shippingAddress as Prisma.JsonObject,
```

---

### 5.2 **DUPLICAÇÃO DE CÓDIGO EM CONTROLLERS** ✅ **CORRIGIDO — MÉDIO**

**Arquivos:**
- `src/controllers/products.controller.ts`
- `src/controllers/categories.controller.ts`

**Correção aplicada:** a transformação está centralizada em `src/utils/slug.ts`. O locale continua específico por entidade (`pt-BR` para produtos e `pt` para categorias), preservando os slugs existentes.

```typescript
export function generateSlug(text: string, locale: "pt" | "pt-BR"): string {
    return slugify(text, { lower: true, strict: true, locale });
}
```

---

### 5.3 **FALTA DE LOGGING ESTRUTURADO** ⚠️ **MÉDIO**

**Arquivos:**
- `src/controllers/products.controller.ts` (linha 64)
- `src/controllers/categories.controller.ts` (linha 37)

**Descrição:**
```typescript
console.error("Erro ao buscar produtos:", error); // ❌ Log não estruturado
```

**Impacto:**
- Difícil rastrear erros em produção
- Não há contextualização (userId, requestId)
- Impossível filtrar/agregar logs em ferramentas de monitoramento

**Ação necessária:**
```typescript
// Usar logger do Fastify
fastify.log.error({
  err: error,
  operation: 'getProducts',
  filters: filter,
  timestamp: new Date().toISOString()
}, 'Erro ao buscar produtos');
```

---

### 5.4 **FALTA DE TESTES** ⚠️ **CRÍTICO**

**Descrição:** Pasta `tests/` existe mas está vazia.

**Impacto:**
- Não há garantia de que funcionalidades funcionam
- Refatorações são arriscadas
- Bugs podem passar para produção
- Impossível fazer CI/CD com confiança

**Ação necessária:**
1. Implementar testes unitários com Vitest:
```bash
npm install -D vitest @vitest/ui
```

2. Exemplo de teste:
```typescript
// tests/auth.service.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { registerUser } from '../src/services/auth.service';

describe('Auth Service', () => {
  it('deve hashear senha ao registrar usuário', async () => {
    const user = await registerUser({
      email: 'test@test.com',
      password: '123456',
      firstName: 'Test',
      lastName: 'User'
    });
    
    expect(user.password).not.toBe('123456');
    expect(user.password).toMatch(/^\$2[ayb]\$.{56}$/); // bcrypt hash
  });
});
```

---

### 5.5 **TRATAMENTO DE ERROS GENÉRICO** ⚠️ **MÉDIO**

**Arquivo:** `src/middlewares/error.middleware.ts`

**Descrição:**
```typescript
return reply.status(500).send({ 
  message: "Erro interno do servidor", 
  debug: error.message // ❌ Expõe stack trace em produção
});
```

**Impacto:**
- Mensagens técnicas podem vazar informações sensíveis (paths, estrutura DB)
- Difícil diferenciar tipos de erro no frontend

**Ação necessária:**
```typescript
export const errorHandler = (error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
  // Logar erro completo
  request.log.error(error);
  
  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: "Erro de validação",
      errors: error.errors,
    });
  }
  
  // Em produção, não expor detalhes
  const isProduction = process.env.NODE_ENV === 'production';
  
  return reply.status(500).send({ 
    message: "Erro interno do servidor",
    ...(isProduction ? {} : { debug: error.message, stack: error.stack })
  });
};
```

---

### 5.6 **VARIÁVEIS DE AMBIENTE SEM VALIDAÇÃO** ⚠️ **MÉDIO**

**Arquivo:** `src/app.ts` (linha 10)

**Descrição:**
```typescript
const PORT = parseInt(process.env.PORT ?? "3000");
// Não valida JWT_SECRET, DATABASE_URL
```

**Impacto:**
- App pode iniciar com configurações inválidas
- Erros difíceis de debugar em runtime

**Ação necessária:**
```typescript
// src/config/env.ts
import z from 'zod';

const envSchema = z.object({
  PORT: z.string().transform(Number),
  NODE_ENV: z.enum(['development', 'production', 'test']),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(32, "JWT_SECRET deve ter no mínimo 32 caracteres"),
});

export const env = envSchema.parse(process.env);

// Usar: env.PORT, env.JWT_SECRET
```

---

### 5.7 **SCHEMAS DUPLICADOS (ZOD VS FASTIFY)** ⚠️ **BAIXO**

**Arquivos:** Rotas vs validators

**Descrição:** Schemas são definidos duas vezes:
1. Fastify schema (OpenAPI) nas rotas
2. Zod schemas em `src/utils/validators.ts`

**Impacto:** Manutenção duplicada. Mudanças precisam ser sincronizadas manualmente.

**Ação necessária:**
Usar biblioteca para gerar Fastify schemas a partir de Zod:
```bash
npm install fastify-zod
```

```typescript
import { buildJsonSchemas } from 'fastify-zod';

const { schemas, $ref } = buildJsonSchemas({
  registerSchema,
  loginSchema,
});

fastify.post('/register', {
  schema: {
    body: $ref('registerSchema'),
    response: { 201: $ref('registerResponseSchema') }
  }
}, register);
```

---

## 📦 6. PROBLEMAS DE DEPENDÊNCIAS

### 6.1 **Versões Incorretas de Dependências**

**Arquivo:** `package.json`

**Estado confirmado em 22/12/2026:** as versões registradas no plano original estavam desatualizadas. Atualmente o projeto usa, entre outras dependências:

| Pacote | Versão atual |
|--------|--------------|
| `bcrypt` | `^6.0.0` |
| `zod` | `^4.6.7` |
| `@prisma/client` | `^6.19.3` |
| `prisma` | `^6.19.3` |

**Pendência real:** não assumir que uma versão é vulnerável somente pelo número. Executar `npm audit --omit=dev`, revisar os avisos e atualizar apenas as versões afetadas com validação de compatibilidade.

**Ação necessária:**
```bash
npm audit --omit=dev
npm audit fix
npm run build
npm test
```

---

## 🎯 PLANO DE EXECUÇÃO

### 📅 **SEMANA 1 - CRÍTICO** (Prioridade Máxima)

#### Dia 1-2: Segurança Imediata
- [ ] **1.1** Rotacionar `DATABASE_URL` no Supabase
- [ ] **1.1** Gerar novo `JWT_SECRET` (mínimo 64 caracteres)
- [ ] **1.1** Atualizar `.env` com novas credenciais
- [x] **1.1** Criar `.env.example` sem valores reais
- [ ] **1.1** Verificar histórico git: `git log --all --full-history --source -- .env`
- [x] **1.1** Confirmar `.env` está em `.gitignore`

#### Dia 3-4: Autenticação e Autorização
- [x] **1.2** Proteger `products.routes.ts` (POST, PUT, DELETE) com autenticação e papel ADMIN
- [x] **1.2** Proteger `categories.routes.ts` (POST, PUT, DELETE) com autenticação e papel ADMIN
- [x] **1.2** Aplicar `authenticate` em todas as rotas de `orders.routes.ts`
- [x] **1.2** Criar `src/middlewares/admin.middleware.ts` com verificação de role
- [x] **1.2** Aplicar `requireAdmin` em rotas de produtos e categorias
- [x] **1.4** Implementar autorização por `userId` em listagem, consulta, atualização, cancelamento e criação de pedidos

#### Dia 5: Correção de Dados Sensíveis
- [x] **1.3** Remover campo `password` de `registerUser` em `auth.service.ts`
- [x] **1.3** Remover campo `password` de `loginUser` em `auth.service.ts`
- [ ] **1.3** Testar endpoints `/auth/register` e `/auth/login`

---

### 📅 **SEMANA 2 - ALTO** (Segurança e Performance)

#### Dia 1-2: Rate Limiting e CORS
- [ ] **2.1** Instalar `@fastify/rate-limit`
- [ ] **2.1** Configurar rate limit global em `app.ts` (100 req/15min)
- [ ] **2.1** Configurar rate limit específico para `/auth` (5 req/15min)
- [ ] **3.1** Restringir CORS em `app.ts` baseado em `NODE_ENV`
- [x] **3.5** Confirmar que CSRF não se aplica enquanto a autenticação usar JWT no header Bearer, sem cookies de autenticação

#### Dia 3-4: Índices no Banco
- [ ] **2.2** Adicionar `@@index([categoryId])` em `Product`
- [ ] **2.2** Adicionar `@@index([active])` em `Product`
- [ ] **2.2** Adicionar `@@index([price])` em `Product`
- [ ] **2.2** Adicionar `@@index([createdAt])` em `Product`
- [ ] **2.2** Adicionar `@@index([status])` em `Order`
- [ ] **2.2** Adicionar `@@index([userId])` em `Order`
- [ ] **2.2** Adicionar `@@index([createdAt])` em `Order`
- [ ] **2.2** Adicionar `@@index([orderId])` em `OrderItem`
- [ ] **2.2** Adicionar `@@index([productId])` em `OrderItem`
- [ ] **2.2** Adicionar `@@index([active])` em `Category`
- [ ] **2.2** Executar `npm run prisma:migrate`

#### Dia 5: Validação de N+1 Queries
- [ ] **1.5** Habilitar temporariamente logging de queries em ambiente local
- [ ] **1.5** Executar `GET /orders` e analisar logs
- [x] **1.5** Reduzir os campos carregados do produto na listagem de pedidos
- [ ] **1.5** Se confirmado N+1, aplicar otimização adequada à estratégia de carregamento observada

---

### 📅 **SEMANA 3 - MÉDIO** (Performance e Segurança)

#### Dia 1-3: Implementar Cache Redis
- [ ] **2.3** Instalar `ioredis @types/ioredis`
- [ ] **2.3** Criar `src/config/redis.ts`
- [ ] **2.3** Adicionar variável `REDIS_URL` no `.env`
- [ ] **2.3** Implementar cache em `products.service.ts` (`getProducts`, `getProductById`)
- [ ] **2.3** Implementar cache em `categories.service.ts` (`getCategories`, `getCategoryById`)
- [ ] **2.3** Adicionar invalidação de cache em operações de criação/atualização/deleção
- [ ] **2.3** Testar cache com requisições repetidas

#### Dia 4-5: Melhorias Gerais
- [ ] **4.2** Instalar `@fastify/compress`
- [ ] **4.2** Configurar compressão em `app.ts`
- [ ] **3.2** Configurar HTTPS/HSTS para produção
- [x] **3.3** Configurar serializers de log para ocultar dados sensíveis
- [ ] **3.4** Adicionar validação `.trim()` e `.max()` em strings do Zod
- [ ] **3.6** Adicionar `.max()` em arrays (`colors`, `images`, `sizes`)

---

### 📅 **SEMANA 4 - MANUTENIBILIDADE** (Qualidade de Código)

#### Dia 1-2: Corrigir Tipos TypeScript
- [ ] **5.1** Substituir `any` por `Prisma.ProductWhereInput` em `products.service.ts`
- [ ] **5.1** Substituir `any` por `Prisma.CategoryWhereInput` em `categories.service.ts`
- [ ] **5.1** Substituir `any` por `Prisma.OrderWhereInput` em `orders.service.ts`
- [ ] **5.1** Substituir `as any` por `as Prisma.JsonObject` em campos JSON
- [ ] **5.6** Criar `src/config/env.ts` com validação Zod de variáveis de ambiente
- [ ] **5.6** Substituir `process.env` por imports de `env` em toda aplicação

#### Dia 3: Refatorar Duplicação
- [x] **5.2** Criar `src/utils/slug.ts` com função `generateSlug`
- [x] **5.2** Refatorar `products.controller.ts` para usar `generateSlug`
- [x] **5.2** Refatorar `categories.controller.ts` para usar `generateSlug`
- [ ] **5.3** Substituir `console.error` por `fastify.log.error` em controllers

#### Dia 4-5: Implementar Testes
- [ ] **5.4** Instalar `vitest @vitest/ui`
- [ ] **5.4** Configurar Vitest em `vitest.config.ts`
- [ ] **5.4** Criar `tests/auth.service.test.ts` (hash de senha)
- [ ] **5.4** Criar `tests/products.service.test.ts` (filtros, paginação)
- [ ] **5.4** Criar `tests/orders.service.test.ts` (validação de estoque)
- [ ] **5.4** Criar `tests/validators.test.ts` (validação Zod)
- [ ] **5.4** Executar `npm test` e garantir 100% de aprovação

---

### 📅 **BACKLOG** (Melhorias Futuras)

#### Performance Avançada
- [ ] **4.1** Implementar cursor-based pagination
- [ ] **2.3** Configurar Redis em produção (Redis Cloud, Upstash ou ElastiCache)
- [ ] Implementar CDN para assets estáticos

#### Manutenibilidade Avançada
- [ ] **5.5** Refatorar `error.middleware.ts` com tratamento específico de erros
- [ ] **5.7** Instalar `fastify-zod` e unificar schemas
- [ ] Adicionar JSDoc em funções complexas
- [ ] Configurar ESLint + Prettier

#### Infraestrutura
- [ ] Configurar CI/CD (GitHub Actions)
- [ ] Adicionar scan de secrets (trufflehog)
- [ ] Configurar HTTPS com Let's Encrypt
- [x] Implementar healthcheck em `/health`
- [ ] Adicionar APM (Sentry, DataDog ou New Relic)
- [ ] Configurar alertas para rate limit atingido, queries lentas (>100ms) e erros 5xx

#### Segurança Avançada
- [ ] Implementar rotação automática de JWT_SECRET
- [ ] Adicionar 2FA (Two-Factor Authentication)
- [ ] Implementar CAPTCHA em `/auth/register` e `/auth/signin`
- [ ] Configurar Web Application Firewall (WAF)

---

## 📊 RESUMO DE IMPACTO

### Por Severidade

| Severidade | Quantidade | % do Total |
|-----------|-----------|-----------|
| 🔴 Crítica | 5 | 16.7% |
| 🟠 Alta | 6 | 20.0% |
| 🟡 Média | 15 | 50.0% |
| 🟢 Baixa | 4 | 13.3% |
| **TOTAL** | **30** | **100%** |

### Por Categoria

| Categoria | Crítico | Alto | Médio | Baixo | Total |
|-----------|---------|------|-------|-------|-------|
| Segurança | 3 | 3 | 6 | 2 | 14 |
| Performance | 2 | 3 | 2 | 0 | 7 |
| Manutenibilidade | 0 | 0 | 7 | 2 | 9 |
| **TOTAL** | **5** | **6** | **15** | **4** | **30** |

---

## ✅ BOAS PRÁTICAS JÁ IMPLEMENTADAS

- ✅ Uso de Prisma ORM (mitiga SQL Injection)
- ✅ Validação com Zod
- ✅ Soft deletes (campos `active`)
- ✅ Queries paralelas com `Promise.all`
- ✅ Transações atômicas em `createOrder`
- ✅ Helmet configurado
- ⚠️ CORS configurado, mas ainda aceita qualquer origem
- ✅ Documentação OpenAPI/Swagger
- ✅ Endpoint `/health` implementado

---

## 🚨 ATENÇÃO - CHECKLIST PRÉ-DEPLOY

Antes de fazer deploy em produção, **OBRIGATORIAMENTE** verificar:

- [ ] Credenciais rotacionadas (DATABASE_URL, JWT_SECRET)
- [ ] Autenticação ativa e autorização por papel/dono implementada
- [ ] Rate limiting ativo
- [ ] CORS restrito a domínios autorizados
- [ ] Índices criados no banco de dados
- [ ] HTTPS configurado
- [x] Logs não expõem dados sensíveis
- [ ] Testes passando (cobertura mínima 80%)
- [ ] `npm audit` sem vulnerabilidades críticas
- [ ] Variáveis de ambiente validadas
- [x] Healthcheck endpoint funcionando

---

**Última atualização:** 22 de dezembro de 2026  
**Responsável:** Equipe de Desenvolvimento Syntax Wear  
**Revisão necessária:** A cada sprint (2 semanas)
