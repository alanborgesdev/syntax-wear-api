import type { FastifyInstance } from "fastify";
import { getOrder, listOrders } from "../controllers/orders.controller.js";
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
                        userId: { type: "number" },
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
}
