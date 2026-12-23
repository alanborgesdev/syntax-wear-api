import { Prisma } from "@prisma/client";
import type {
    CreateOrder,
    OrderFilters,
    UpdateOrder,
} from "../types/index.js";
import { prisma } from "../utils/prisma.js";

const userSelection = {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
};

const orderIncludes = {
    items: {
        include: {
            product: { include: { category: true } },
        },
    },
    user: { select: userSelection },
};

const getRequesterIsAdmin = async (requestingUserId: number) => {
    const user = await prisma.user.findUnique({
        where: { id: requestingUserId },
        select: { role: true },
    });

    if (!user) {
        throw new Error("Usuário não encontrado");
    }

    return user.role === "ADMIN";
};

const ensureOrderAccess = async (
    id: number,
    requestingUserId: number,
    isAdmin: boolean,
    activeOnly = true,
) => {
    const order = await prisma.order.findFirst({
        where: { id, ...(activeOnly ? { active: true } : {}) },
        select: { userId: true },
    });

    if (!order) {
        throw new Error("Pedido não encontrado");
    }

    if (!isAdmin && order.userId !== requestingUserId) {
        throw new Error("Você não tem permissão para acessar este pedido");
    }
};

export const getOrders = async (
    filters: OrderFilters,
    requestingUserId: number,
) => {
    const isAdmin = await getRequesterIsAdmin(requestingUserId);
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
        active: true,
        ...(!isAdmin
            ? { userId: requestingUserId }
            : filters.userId !== undefined
              ? { userId: filters.userId }
              : {}),
    };

    if (filters.status) {
        where.status = filters.status;
    }

    if (filters.startDate || filters.endDate) {
        where.createdAt = {
            ...(filters.startDate ? { gte: new Date(filters.startDate) } : {}),
            ...(filters.endDate ? { lte: new Date(filters.endDate) } : {}),
        };
    }

    const [orders, total] = await Promise.all([
        prisma.order.findMany({
            where,
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                },
                user: { select: userSelection },
            },
        }),
        prisma.order.count({ where }),
    ]);

    return {
        data: orders,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
};

export const getOrderById = async (
    id: number,
    requestingUserId: number,
) => {
    const isAdmin = await getRequesterIsAdmin(requestingUserId);
    await ensureOrderAccess(id, requestingUserId, isAdmin);

    const order = await prisma.order.findFirst({
        where: { id, active: true },
        include: orderIncludes,
    });

    if (!order) {
        throw new Error("Pedido não encontrado");
    }

    return order;
};

export const createOrder = async (
    data: CreateOrder,
    requestingUserId: number,
) => {
    const isAdmin = await getRequesterIsAdmin(requestingUserId);

    if (
        !isAdmin &&
        data.userId !== undefined &&
        data.userId !== requestingUserId
    ) {
        throw new Error("Você não pode criar pedido para outro usuário");
    }

    const orderUserId =
        isAdmin && data.userId !== undefined
            ? data.userId
            : requestingUserId;

    if (orderUserId !== requestingUserId) {
        const user = await prisma.user.findUnique({
            where: { id: orderUserId },
            select: { id: true },
        });

        if (!user) {
            throw new Error("Usuário não encontrado");
        }
    }

    const productIds = [...new Set(data.items.map((item) => item.productId))];
    const products = await prisma.product.findMany({
        where: { id: { in: productIds } },
        select: {
            id: true,
            name: true,
            price: true,
            stock: true,
            active: true,
            sizes: true,
        },
    });
    const productsById = new Map<number, (typeof products)[number]>();
    for (const product of products) {
        productsById.set(product.id, product);
    }
    const quantitiesByProduct = new Map<number, number>();

    for (const item of data.items) {
        const product = productsById.get(item.productId);
        if (!product) {
            throw new Error(`Produto ${item.productId} não encontrado`);
        }

        if (!product.active) {
            throw new Error(`Produto ${product.name} está inativo`);
        }

        const availableSizes = Array.isArray(product.sizes)
            ? product.sizes.filter(
                  (size): size is string => typeof size === "string",
              )
            : [];

        if (availableSizes.length > 0 && !item.size) {
            throw new Error(`Produto ${product.name} requer seleção de tamanho`);
        }

        if (item.size && !availableSizes.includes(item.size)) {
            throw new Error(
                `Tamanho ${item.size} não disponível para ${product.name}`,
            );
        }

        quantitiesByProduct.set(
            item.productId,
            (quantitiesByProduct.get(item.productId) ?? 0) + item.quantity,
        );
    }

    for (const [productId, quantity] of quantitiesByProduct) {
        const product = productsById.get(productId);
        if (!product) {
            throw new Error(`Produto ${productId} não encontrado`);
        }

        if (product.stock < quantity) {
            throw new Error(
                `Estoque insuficiente para ${product.name}. Disponível: ${product.stock}, solicitado: ${quantity}`,
            );
        }
    }

    const total = data.items.reduce((sum, item) => {
        const product = productsById.get(item.productId);
        if (!product) {
            throw new Error(`Produto ${item.productId} não encontrado`);
        }

        return sum.plus(product.price.mul(item.quantity));
    }, new Prisma.Decimal(0));

    return prisma.$transaction(async (transaction) => {
        for (const [productId, quantity] of quantitiesByProduct) {
            const updated = await transaction.product.updateMany({
                where: {
                    id: productId,
                    active: true,
                    stock: { gte: quantity },
                },
                data: { stock: { decrement: quantity } },
            });

            if (updated.count === 0) {
                const product = await transaction.product.findUnique({
                    where: { id: productId },
                    select: { name: true, active: true, stock: true },
                });

                if (!product) {
                    throw new Error(`Produto ${productId} não encontrado`);
                }

                if (!product.active) {
                    throw new Error(`Produto ${product.name} está inativo`);
                }

                throw new Error(
                    `Estoque insuficiente para ${product.name}. Disponível: ${product.stock}, solicitado: ${quantity}`,
                );
            }
        }

        return transaction.order.create({
            data: {
                user: { connect: { id: orderUserId } },
                total,
                status: "PENDING",
                shippingAddress: data.shippingAddress,
                paymentMethod: data.paymentMethod,
                items: {
                    create: data.items.map((item) => {
                        const product = productsById.get(item.productId);
                        if (!product) {
                            throw new Error(
                                `Produto ${item.productId} não encontrado`,
                            );
                        }

                        return {
                            product: { connect: { id: product.id } },
                            price: product.price,
                            quantity: item.quantity,
                            ...(item.size ? { size: item.size } : {}),
                        };
                    }),
                },
            },
            include: orderIncludes,
        });
    });
};

export const updateOrder = async (
    id: number,
    data: UpdateOrder,
    requestingUserId: number,
) => {
    const isAdmin = await getRequesterIsAdmin(requestingUserId);
    await ensureOrderAccess(id, requestingUserId, isAdmin);

    const updated = await prisma.order.updateMany({
        where: {
            id,
            active: true,
            ...(!isAdmin ? { userId: requestingUserId } : {}),
        },
        data,
    });

    if (updated.count === 0) {
        throw new Error("Pedido não encontrado");
    }

    const order = await prisma.order.findFirst({
        where: { id, active: true },
        include: orderIncludes,
    });

    if (!order) {
        throw new Error("Pedido não encontrado");
    }

    return order;
};

export const deleteOrder = async (id: number, requestingUserId: number) => {
    const isAdmin = await getRequesterIsAdmin(requestingUserId);
    await ensureOrderAccess(id, requestingUserId, isAdmin, false);

    const updated = await prisma.order.updateMany({
        where: {
            id,
            ...(!isAdmin ? { userId: requestingUserId } : {}),
        },
        data: { status: "CANCELLED" },
    });

    if (updated.count === 0) {
        throw new Error("Pedido não encontrado");
    }
};
