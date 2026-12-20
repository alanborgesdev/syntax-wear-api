import type { FastifyInstance } from "fastify";
import {
    createNewOrder,
    deleteExistingOrder,
    getOrder,
    listOrders,
    updateExistingOrder,
} from "../controllers/orders.controller.js";
import { authenticate } from "../middlewares/auth.middlewares.js";

const orderResponseSchema = {
    type: "object",
    additionalProperties: true,
    properties: {
        id: { type: "number" },
        userId: { type: "number", nullable: true },
        user: {
            type: "object",
            nullable: true,
            additionalProperties: true,
            properties: {
                id: { type: "number" },
                firstName: { type: "string" },
                lastName: { type: "string" },
                email: { type: "string" },
            },
        },
        total: { type: "string" },
        status: {
            type: "string",
            enum: ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"],
        },
        shippingAddress: { type: "object", additionalProperties: true },
        paymentMethod: { type: "string" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        active: { type: "boolean" },
        items: {
            type: "array",
            items: {
                type: "object",
                additionalProperties: true,
                properties: {
                    id: { type: "number" },
                    orderId: { type: "number" },
                    productId: { type: "number" },
                    price: { type: "string" },
                    quantity: { type: "number" },
                    size: { type: "string", nullable: true },
                    createdAt: { type: "string", format: "date-time" },
                    product: {
                        type: "object",
                        additionalProperties: true,
                        properties: {
                            id: { type: "number" },
                            name: { type: "string" },
                            slug: { type: "string" },
                            category: {
                                type: "object",
                                nullable: true,
                                additionalProperties: true,
                            },
                        },
                    },
                },
            },
        },
    },
};

export default async function orderRoutes(fastify: FastifyInstance) {
    // fastify.addHook("onRequest", authenticate);

    fastify.get(
        "/",
        {
            schema: {
                tags: ["Orders"],
                description: "Lista pedidos com filtros e paginação",
                security: [{ bearerAuth: [] }],
                querystring: {
                    type: "object",
                    properties: {
                        page: { type: "number" },
                        limit: { type: "number" },
                        status: {
                            type: "string",
                            enum: [
                                "PENDING",
                                "PAID",
                                "SHIPPED",
                                "DELIVERED",
                                "CANCELLED",
                            ],
                        },
                        userId: { type: "integer", minimum: 1 },
                        startDate: { type: "string", format: "date-time" },
                        endDate: { type: "string", format: "date-time" },
                    },
                },
                response: {
                    200: {
                        description: "Lista de pedidos",
                        type: "object",
                        properties: {
                            data: {
                                type: "array",
                                items: orderResponseSchema,
                            },
                            total: { type: "number" },
                            page: { type: "number" },
                            limit: { type: "number" },
                            totalPages: { type: "number" },
                        },
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    500: {
                        description: "Erro interno do servidor",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            debug: { type: "string" },
                        },
                    },
                },
            },
        },
        listOrders,
    );

    fastify.post(
        "/",
        {
            schema: {
                tags: ["Orders"],
                description:
                    "Cria um pedido, valida os produtos e atualiza o estoque",
                security: [{ bearerAuth: [] }],
                body: {
                    type: "object",
                    required: ["items", "shippingAddress", "paymentMethod"],
                    properties: {
                        userId: { type: "number" },
                        items: {
                            type: "array",
                            minItems: 1,
                            items: {
                                type: "object",
                                required: ["productId", "quantity"],
                                properties: {
                                    productId: {
                                        type: "integer",
                                        description: "ID do produto",
                                    },
                                    quantity: {
                                        type: "integer",
                                        description: "Quantidade",
                                    },
                                    size: { type: "string" },
                                },
                            },
                        },
                        shippingAddress: {
                            type: "object",
                            required: [
                                "cep",
                                "street",
                                "number",
                                "neighborhood",
                                "city",
                                "state",
                            ],
                            properties: {
                                cep: {
                                    type: "string",
                                    description: "CEP com 8 caracteres",
                                },
                                street: { type: "string" },
                                number: { type: "string" },
                                complement: { type: "string" },
                                neighborhood: { type: "string" },
                                city: { type: "string" },
                                state: {
                                    type: "string",
                                    description: "Estado (UF)",
                                },
                                country: { type: "string", default: "BR" },
                            },
                        },
                        paymentMethod: { type: "string", minLength: 1 },
                    },
                },
                response: {
                    201: {
                        description: "Pedido criado com sucesso",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            orderId: { type: "number" },
                        },
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            errors: {},
                        },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    500: {
                        description: "Erro interno do servidor",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            debug: { type: "string" },
                        },
                    },
                },
            },
        },
        createNewOrder,
    );

    fastify.put(
        "/:id",
        {
            schema: {
                tags: ["Orders"],
                description:
                    "Atualiza o status e/ou endereço de entrega do pedido",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: { id: { type: "number" } },
                    required: ["id"],
                },
                body: {
                    type: "object",
                    properties: {
                        status: {
                            type: "string",
                            enum: [
                                "PENDING",
                                "PAID",
                                "SHIPPED",
                                "DELIVERED",
                                "CANCELLED",
                            ],
                        },
                        shippingAddress: {
                            type: "object",
                            required: [
                                "cep",
                                "street",
                                "number",
                                "neighborhood",
                                "city",
                                "state",
                            ],
                            properties: {
                                cep: { type: "string" },
                                street: { type: "string" },
                                number: { type: "string" },
                                complement: { type: "string" },
                                neighborhood: { type: "string" },
                                city: { type: "string" },
                                state: {
                                    type: "string",
                                },
                                country: { type: "string", default: "BR" },
                            },
                        },
                    },
                },
                response: {
                    200: {
                        description: "Pedido atualizado com sucesso",
                        ...orderResponseSchema,
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            errors: {},
                        },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    404: {
                        description: "Pedido não encontrado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    500: {
                        description: "Erro interno do servidor",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            debug: { type: "string" },
                        },
                    },
                },
            },
        },
        updateExistingOrder,
    );

    fastify.get(
        "/:id",
        {
            schema: {
                tags: ["Orders"],
                description: "Obtém um pedido por ID com produtos e categorias",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: { id: { type: "number" } },
                    required: ["id"],
                },
                response: {
                    200: {
                        description: "Pedido encontrado",
                        ...orderResponseSchema,
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    404: {
                        description: "Pedido não encontrado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    500: {
                        description: "Erro interno do servidor",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            debug: { type: "string" },
                        },
                    },
                },
            },
        },
        getOrder,
    );

    fastify.delete(
        "/:id",
        {
            schema: {
                tags: ["Orders"],
                description:
                    "Cancelar pedido (altera status para CANCELLED sem reversão de estoque)",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: { id: { type: "number" } },
                    required: ["id"],
                },
                response: {
                    200: {
                        description: "Pedido cancelado com sucesso",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    404: {
                        description: "Pedido não encontrado",
                        type: "object",
                        properties: { message: { type: "string" } },
                    },
                    500: {
                        description: "Erro interno do servidor",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            debug: { type: "string" },
                        },
                    },
                },
            },
        },
        deleteExistingOrder,
    );
}
