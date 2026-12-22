import type { FastifyInstance } from "fastify";
import type { CreateProduct } from "../types/index.js";
import {
    createNewProduct,
    deleteExistingProduct,
    getProduct,
    listProducts,
    updateExistingProduct,
} from "../controllers/products.controller.js";
import { authenticate } from "../middlewares/auth.middlewares.js";
import { requireAdmin } from "../middlewares/admin.middleware.js";

export default async function productRoutes(fastify: FastifyInstance) {
    fastify.get(
        "/",
        {
            schema: {
                tags: ["Products"],
                description: "Lista produtos com filtros opcionais",
                querystring: {
                    type: "object",
                    properties: {
                        page: {
                            type: "number",
                        },
                        limit: {
                            type: "number",
                        },
                        minPrice: {
                            type: "number",
                        },
                        maxPrice: {
                            type: "number",
                        },
                        search: {
                            type: "string",
                        },
                        sortBy: {
                            type: "string",
                            enum: ["price", "name", "createdAt"],
                        },
                        sortOrder: {
                            type: "string",
                            enum: ["asc", "desc"],
                        },
                    },
                },
                response: {
                    200: {
                        description: "Lista de produtos",
                        type: "object",
                        properties: {
                            data: {
                                type: "array",
                                items: {
                                    type: "object",
                                    properties: {
                                        id: { type: "number" },
                                        name: { type: "string" },
                                        price: { type: "number" },
                                        createdAt: {
                                            type: "string",
                                            format: "date-time",
                                        },
                                        color: { type: "string" },
                                        description: { type: "string" },
                                        stock: { type: "number" },
                                        sizes: {
                                            type: "array",
                                            items: { type: "string" },
                                        },
                                        images: {
                                            type: "array",
                                            items: {
                                                type: "string",
                                                format: "uri",
                                            },
                                        },
                                        colors: {
                                            type: "array",
                                            items: { type: "string" },
                                        },
                                        active: { type: "boolean" },
                                        updatedAt: {
                                            type: "string",
                                            format: "date-time",
                                        },
                                        categoryId: { type: "number" },
                                        category: {
                                            type: "object",
                                            properties: {
                                                id: { type: "number" },
                                                name: { type: "string" },
                                                slug: { type: "string" },
                                                description: {
                                                    type: "string",
                                                    nullable: true,
                                                },
                                                active: { type: "boolean" },
                                                createdAt: {
                                                    type: "string",
                                                    format: "date-time",
                                                },
                                                updatedAt: {
                                                    type: "string",
                                                    format: "date-time",
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                            total: { type: "number" },
                            page: { type: "number" },
                            limit: { type: "number" },
                            totalPages: { type: "number" },
                        },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                },
            },
        },
        listProducts,
    );

    fastify.get(
        "/:id",
        {
            schema: {
                tags: ["Products"],
                description: "Obtém detalhes de um produto pelo ID",
                params: {
                    type: "object",
                    properties: {
                        id: {
                            type: "number",
                        },
                    },
                    required: ["id"],
                },
                response: {
                    200: {
                        description: "Produto encontrado",
                        type: "object",
                        properties: {
                            id: { type: "number" },
                            name: { type: "string" },
                            price: { type: "number" },
                            createdAt: { type: "string", format: "date-time" },
                            color: { type: "string" },
                            description: { type: "string" },
                            stock: { type: "number" },
                            sizes: {
                                type: "array",
                                items: { type: "string" },
                            },
                            images: {
                                type: "array",
                                items: { type: "string", format: "uri" },
                            },
                            colors: {
                                type: "array",
                                items: { type: "string" },
                            },
                            slug: { type: "string" },
                            active: { type: "boolean" },
                            updatedAt: { type: "string", format: "date-time" },
                            categoryId: { type: "number" },
                            category: {
                                type: "object",
                                properties: {
                                    id: { type: "number" },
                                    name: { type: "string" },
                                },
                            },
                        },
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                    401: {
                        description: "Não autorizado",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                },
            },
        },
        getProduct,
    );

    fastify.post<{ Body: CreateProduct }>(
        "/",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Products"],
                description: "Cria um novo produto",
                body: {
                    type: "object",
                    required: [
                        "name",
                        "description",
                        "price",
                        "stock",
                        "active",
                        "categoryId",
                    ],
                    properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        price: { type: "number" },
                        stock: { type: "number" },
                        active: { type: "boolean" },
                        categoryId: { type: "number" },
                        colors: {
                            type: "array",
                            items: { type: "string" },
                        },
                        sizes: {
                            type: "array",
                            items: { type: "string" },
                        },
                        images: {
                            type: "array",
                            items: { type: "string" },
                        },
                    },
                },
                response: {
                    201: {
                        description: "Produto criado com sucesso",
                        type: "object",
                        properties: {
                            message: { type: "string" },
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
        createNewProduct,
    );

    fastify.put<{ Params: { id: string }; Body: Partial<CreateProduct> }>(
        "/:id",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Products"],
                description: "Atualiza um produto existente",
                body: {
                    type: "object",
                    properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        price: { type: "number" },
                        stock: { type: "number" },
                        active: { type: "boolean" },
                        colors: {
                            type: "array",
                            items: { type: "string" },
                        },
                        sizes: {
                            type: "array",
                            items: { type: "string" },
                        },
                        images: {
                            type: "array",
                            items: { type: "string" },
                        },
                        categoryId: { type: "number" },
                    },
                },
                response: {
                    200: {
                        description: "Produto atualizado com sucesso",
                        type: "object",
                        properties: {
                            id: { type: "number" },
                            name: { type: "string" },
                            description: { type: "string" },
                            price: { type: "number" },
                            stock: { type: "number" },
                            categoryId: { type: "number" },
                            category: {
                                type: "object",
                                properties: {
                                    id: { type: "number" },
                                    name: { type: "string" },
                                    slug: { type: "string" },
                                    description: {
                                        type: "string",
                                        nullable: true,
                                    },
                                    active: { type: "boolean" },
                                    createdAt: {
                                        type: "string",
                                        format: "date-time",
                                    },
                                    updatedAt: {
                                        type: "string",
                                        format: "date-time",
                                    },
                                },
                            },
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
        updateExistingProduct,
    );

    fastify.delete<{ Params: { id: number } }>(
        "/:id",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Products"],
                description: "Deleta um produto pelo ID",
                params: {
                    type: "object",
                    properties: {
                        id: { type: "number" },
                    },
                    required: ["id"],
                },
                response: {
                    204: {
                        description: "Produto deletado com sucesso",
                        type: "object",
                    },
                    404: {
                        description: "Produto não encontrado",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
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
        deleteExistingProduct,
    );
}
