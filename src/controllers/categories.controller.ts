import type { FastifyReply, FastifyRequest } from "fastify";
import type {
    CategoryFilters,
    CreateCategory,
    UpdateCategory,
} from "../types/index.js";
import {
    createCategory,
    deleteCategory,
    getCategories,
    getCategoryById,
    updateCategory,
} from "../services/categories.service.js";
import {
    categoryFiltersSchema,
    categoryIdSchema,
    createCategorySchema,
    updateCategorySchema,
} from "../utils/validators.js";
import { generateSlug } from "../utils/slug.js";

export const listCategories = async (
    request: FastifyRequest<{ Querystring: CategoryFilters }>,
    reply: FastifyReply,
) => {
    const filters = categoryFiltersSchema.parse(request.query);
    const result = await getCategories(filters);
    reply.status(200).send(result);
};

export const getCategory = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = categoryIdSchema.parse(request.params);
    const category = await getCategoryById(id);
    reply.status(200).send(category);
};

export const createNewCategory = async (
    request: FastifyRequest<{
        Body: Omit<CreateCategory, "slug">;
    }>,
    reply: FastifyReply,
) => {
    const body = createCategorySchema.parse(request.body);
    const category = await createCategory({
        ...body,
        slug: generateSlug(body.name, "pt"),
    });

    reply.status(201).send({ message: "Categoria criada com sucesso" });
};

export const updateExistingCategory = async (
    request: FastifyRequest<{
        Params: { id: string };
        Body: Omit<UpdateCategory, "slug">;
    }>,
    reply: FastifyReply,
) => {
    const { id } = categoryIdSchema.parse(request.params);
    const body = updateCategorySchema.parse(request.body);
    const data: UpdateCategory = {
        ...body,
        ...(body.name
            ? {
                  slug: generateSlug(body.name, "pt"),
              }
            : {}),
    };

    const category = await updateCategory(id, data);
    reply.status(200).send(category);
};

export const deleteExistingCategory = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = categoryIdSchema.parse(request.params);
    await deleteCategory(id);
    reply.status(204).send();
};
