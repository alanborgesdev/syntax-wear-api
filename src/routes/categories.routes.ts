import type { FastifyInstance } from "fastify";
import type { CreateCategory, UpdateCategory } from "../types/index.js";
import {
    createNewCategory,
    deleteExistingCategory,
    getCategory,
    listCategories,
    updateExistingCategory,
} from "../controllers/categories.controller.js";
import { authenticate } from "../middlewares/auth.middlewares.js";
import { requireAdmin } from "../middlewares/admin.middleware.js";

export default async function categoryRoutes(fastify: FastifyInstance) {

    fastify.get(
        "/",
        {
            schema: {
                tags: ["Categories"],
                description: "Lista categorias com filtros opcionais",
                security: [{ bearerAuth: [] }],
                querystring: {
                    type: "object",
                    properties: {
                        page: { type: "number" },
                        limit: { type: "number" },
                        search: { type: "string" },
                    },
                },
                response: {
                    200: {
                        description: "Lista de categorias",
                        type: "object",
                        properties: {
                            data: {
                                type: "array",
                                items: {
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
                            total: { type: "number" },
                            page: { type: "number" },
                            limit: { type: "number" },
                            totalPages: { type: "number" },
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
        listCategories,
    );

    fastify.get(
        "/:id",
        {
            schema: {
                tags: ["Categories"],
                description: "Obtém uma categoria pelo ID",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: {
                        id: { type: "number" },
                    },
                    required: ["id"],
                },
                response: {
                    200: {
                        description: "Categoria encontrada",
                        type: "object",
                        properties: {
                            id: { type: "number" },
                            name: { type: "string" },
                            slug: { type: "string" },
                            description: { type: "string", nullable: true },
                            active: { type: "boolean" },
                            createdAt: { type: "string", format: "date-time" },
                            updatedAt: { type: "string", format: "date-time" },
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
                    404: {
                        description: "Categoria não encontrada",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                        },
                    },
                },
            },
        },
        getCategory,
    );

    fastify.post<{ Body: Omit<CreateCategory, "slug"> }>(
        "/",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Categories"],
                description: "Cria uma nova categoria",
                security: [{ bearerAuth: [] }],
                body: {
                    type: "object",
                    required: ["name", "active"],
                    properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        active: { type: "boolean" },
                    },
                },
                response: {
                    201: {
                        description: "Categoria criada com sucesso",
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
        createNewCategory,
    );

    fastify.put<{ Params: { id: string }; Body: Omit<UpdateCategory, "slug"> }>(
        "/:id",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Categories"],
                description: "Atualiza uma categoria existente",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: {
                        id: { type: "number" },
                    },
                    required: ["id"],
                },
                body: {
                    type: "object",
                    properties: {
                        name: { type: "string" },
                        description: { type: "string" },
                        active: { type: "boolean" },
                    },
                },
                response: {
                    200: {
                        description: "Categoria atualizada com sucesso",
                        type: "object",
                        properties: {
                            id: { type: "number" },
                            name: { type: "string" },
                            slug: { type: "string" },
                            description: { type: "string", nullable: true },
                            active: { type: "boolean" },
                            createdAt: { type: "string", format: "date-time" },
                            updatedAt: { type: "string", format: "date-time" },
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
                    404: {
                        description: "Categoria não encontrada",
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
        updateExistingCategory,
    );

    fastify.delete<{ Params: { id: string } }>(
        "/:id",
        {
            preHandler: [authenticate, requireAdmin],
            schema: {
                tags: ["Categories"],
                description:
                    "Desativa uma categoria e os produtos vinculados (soft delete)",
                security: [{ bearerAuth: [] }],
                params: {
                    type: "object",
                    properties: {
                        id: { type: "number" },
                    },
                    required: ["id"],
                },
                response: {
                    204: {
                        description: "Categoria desativada com sucesso",
                    },
                    400: {
                        description: "Requisição inválida",
                        type: "object",
                        properties: {
                            message: { type: "string" },
                            errors: {},
                        },
                    },
                    404: {
                        description: "Categoria não encontrada",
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
        deleteExistingCategory,
    );
}
