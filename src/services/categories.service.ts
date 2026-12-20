import { Prisma } from "@prisma/client";
import { prisma } from "../utils/prisma.js";
import type {
    CategoryFilters,
    CreateCategory,
    UpdateCategory,
} from "../types/index.js";

export const getCategories = async (filters: CategoryFilters) => {
    const page = Number(filters.page ?? 1);
    const limit = Number(filters.limit ?? 10);
    const search = filters.search?.trim();
    const skip = (page - 1) * limit;

    const where: Prisma.CategoryWhereInput = {
        active: true,
    };

    if (search) {
        where.name = {
            contains: search,
            mode: "insensitive",
        };
    }

    const [categories, total] = await Promise.all([
        prisma.category.findMany({
            where,
            skip,
            take: limit,
        }),
        prisma.category.count({ where }),
    ]);

    return {
        data: categories,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
};

export const getCategoryById = async (id: number) => {
    const category = await prisma.category.findUnique({
        where: { id },
    });

    if (!category) {
        throw new Error("Categoria não encontrada");
    }

    return category;
};

export const createCategory = async (data: CreateCategory) => {
    const existingCategory = await prisma.category.findUnique({
        where: { slug: data.slug },
        select: { id: true },
    });

    if (existingCategory) {
        throw new Error(
            "Slug já existe. Escolha outro nome para a categoria.",
        );
    }

    try {
        return await prisma.category.create({ data });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new Error(
                "Slug já existe. Escolha outro nome para a categoria.",
            );
        }

        throw error;
    }
};

export const updateCategory = async (id: number, data: UpdateCategory) => {
    const existingCategory = await prisma.category.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!existingCategory) {
        throw new Error("Categoria não encontrada");
    }

    if (data.slug) {
        const categoryWithSlug = await prisma.category.findUnique({
            where: { slug: data.slug },
            select: { id: true },
        });

        if (categoryWithSlug && categoryWithSlug.id !== id) {
            throw new Error(
                "Slug já existe. Escolha outro nome para a categoria.",
            );
        }
    }

    try {
        return await prisma.category.update({
            where: { id },
            data,
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new Error(
                "Slug já existe. Escolha outro nome para a categoria.",
            );
        }

        throw error;
    }
};

export const deleteCategory = async (id: number) => {
    const existingCategory = await prisma.category.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!existingCategory) {
        throw new Error("Categoria não encontrada");
    }

    await prisma.$transaction([
        prisma.product.updateMany({
            where: { categoryId: id },
            data: { active: false },
        }),
        prisma.category.update({
            where: { id },
            data: { active: false },
        }),
    ]);
};
