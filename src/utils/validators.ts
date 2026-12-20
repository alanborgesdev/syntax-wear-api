import z, { size, slugify, string } from "zod";

export const loginSchema = z.object({
    email: z.email("Email inválido"),
    password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export const registerSchema = z.object({
    firstName: z.string().min(1, "Nome é obrigatório"),
    lastName: z.string().min(1, "Sobrenome é obrigatório"),
    email: z.email("Email inválido"),
    password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
    cpf: z.string().optional(),
    dateOfBirth: z.string().optional(),
    phone: z.string().optional(),
});

export const productFiltersSchema = z.object({
    page: z.coerce
        .number()
        .int()
        .min(1, "Página deve ser no mínimo 1")
        .optional(),
    limit: z.coerce
        .number()
        .int()
        .min(1, "Limite deve ser no mínimo 1")
        .optional(),
    minPrice: z.coerce
        .number()
        .nonnegative()
        .min(0, "Preço mínimo deve ser positivo")
        .optional(),
    maxPrice: z.coerce
        .number()
        .nonnegative()
        .min(0, "Preço máximo deve ser positivo")
        .optional(),
    search: z.string().optional(),
    sortBy: z.enum(["price", "name", "createdAt"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
});

export const createProductSchema = z.object({
    name: z.string().min(1, "Nome é obrigatório"),
    description: z.string().min(1, "Descrição é obrigatória"),
    price: z.number().nonnegative("Preço deve ser positivo"),
    colors: z.array(z.string()).optional(),
    sizes: z.array(z.string()).optional(),
    slug: z.string().min(1, "Slug é obrigatório"),
    stock: z.number().int().nonnegative("Estoque deve ser positivo"),
    active: z.boolean(),
    images: z.array(z.string()).optional(),
    categoryId: z.number().int().positive("Categoria inválida"),
});

export const updateProductSchema = z.object({
    name: z.string().min(1, "Nome é obrigatório").optional(),
    description: z.string().min(1, "Descrição é obrigatória").optional(),
    price: z.number().nonnegative("Preço deve ser positivo").optional(),
    colors: z.array(z.string()).optional(),
    sizes: z.array(z.string()).optional(),
    slug: z.string().min(1, "Slug é obrigatório").optional(),
    stock: z.number().int().nonnegative("Estoque deve ser positivo").optional(),
    active: z.boolean().optional(),
    images: z.array(z.string()).optional(),
    categoryId: z.number().int().positive("Categoria inválida").optional(),
});

export const deleteProductSchema = z.object({
    id: z.number().int().min(1, "ID inválido"),
});

export const categoryFiltersSchema = z.object({
    page: z.coerce
        .number()
        .int()
        .min(1, "Página deve ser no mínimo 1")
        .optional(),
    limit: z.coerce
        .number()
        .int()
        .min(1, "Limite deve ser no mínimo 1")
        .optional(),
    search: z.string().optional(),
});

export const createCategorySchema = z.object({
    name: z.string().trim().min(1, "Nome é obrigatório"),
    description: z.string().optional(),
    active: z.boolean(),
});

export const updateCategorySchema = z
    .object({
        name: z.string().trim().min(1, "Nome é obrigatório").optional(),
        description: z.string().optional(),
        active: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: "Informe ao menos um campo para atualizar",
    });

export const categoryIdSchema = z.object({
    id: z.coerce.number().int().min(1, "ID inválido"),
});

export const orderFiltersSchema = z
    .object({
        page: z.coerce
            .number()
            .int()
            .min(1, "Página deve ser no mínimo 1")
            .optional(),
        limit: z.coerce
            .number()
            .int()
            .min(1, "Limite deve ser no mínimo 1")
            .optional(),
        status: z
            .enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"])
            .optional(),
        userId: z.coerce
            .number()
            .int()
            .positive("ID do usuário inválido")
            .optional(),
        startDate: z.iso.datetime({ offset: true }).optional(),
        endDate: z.iso.datetime({ offset: true }).optional(),
    })
    .refine(
        ({ startDate, endDate }) =>
            !startDate ||
            !endDate ||
            new Date(startDate).getTime() <= new Date(endDate).getTime(),
        {
            path: ["endDate"],
            message: "A data final deve ser posterior ou igual à data inicial",
        },
    );

export const orderIdSchema = z.object({
    id: z.coerce.number().int().min(1, "ID inválido"),
});
