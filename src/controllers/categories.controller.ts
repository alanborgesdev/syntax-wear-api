import type { FastifyReply, FastifyRequest } from "fastify";
import slugify from "slugify";
import type { CategoryFilters, CreateCategory } from "../types/index.js";
import {
    createCategory,
    getCategories,
    getCategoryById,
} from "../services/categories.service.js";
import {
    categoryFiltersSchema,
    categoryIdSchema,
    createCategorySchema,
} from "../utils/validators.js";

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
        slug: slugify(body.name, {
            lower: true,
            strict: true,
            locale: "pt",
        }),
    });

    reply.status(201).send({ message: "Categoria criada com sucesso" });
};
