import type { FastifyReply, FastifyRequest } from "fastify";
import type {
    CreateOrder,
    OrderFilters,
    UpdateOrder,
} from "../types/index.js";
import {
    createOrder,
    deleteOrder,
    getOrderById,
    getOrders,
    updateOrder,
} from "../services/orders.service.js";
import {
    createOrderSchema,
    orderFiltersSchema,
    orderIdSchema,
    updateOrderSchema,
} from "../utils/validators.js";

const getRequesterUserId = async (request: FastifyRequest) => {
    const payload = await request.jwtVerify<{ userId: number }>();
    return payload.userId;
};

const handleOrderError = (error: unknown, reply: FastifyReply) => {
    if (!(error instanceof Error)) {
        return undefined;
    }

    if (error.message === "Pedido não encontrado") {
        return reply.status(404).send({ message: error.message });
    }

    if (
        error.message === "Você não tem permissão para acessar este pedido" ||
        error.message === "Você não pode criar pedido para outro usuário"
    ) {
        return reply.status(403).send({ message: error.message });
    }

    return undefined;
};

export const listOrders = async (
    request: FastifyRequest<{ Querystring: OrderFilters }>,
    reply: FastifyReply,
) => {
    const filters = orderFiltersSchema.parse(request.query);
    const requestingUserId = await getRequesterUserId(request);
    const result = await getOrders(filters, requestingUserId);
    reply.status(200).send(result);
};

export const getOrder = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = orderIdSchema.parse(request.params);
    try {
        const requestingUserId = await getRequesterUserId(request);
        const order = await getOrderById(id, requestingUserId);
        return reply.status(200).send(order);
    } catch (error) {
        const response = handleOrderError(error, reply);
        if (response) return response;
        throw error;
    }
};

export const createNewOrder = async (
    request: FastifyRequest<{ Body: CreateOrder }>,
    reply: FastifyReply,
) => {
    const data = createOrderSchema.parse(request.body);
    const requestingUserId = await getRequesterUserId(request);
    try {
        const order = await createOrder(data, requestingUserId);
        return reply.status(201).send({
            message: "Pedido criado com sucesso",
            orderId: order.id,
        });
    } catch (error) {
        const response = handleOrderError(error, reply);
        if (response) return response;
        throw error;
    }
};

export const updateExistingOrder = async (
    request: FastifyRequest<{
        Params: { id: string };
        Body: UpdateOrder;
    }>,
    reply: FastifyReply,
) => {
    const { id } = orderIdSchema.parse(request.params);
    const data = updateOrderSchema.parse(request.body);

    try {
        const requestingUserId = await getRequesterUserId(request);
        const order = await updateOrder(id, data, requestingUserId);
        return reply.status(200).send(order);
    } catch (error) {
        const response = handleOrderError(error, reply);
        if (response) return response;
        throw error;
    }
};

export const deleteExistingOrder = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = orderIdSchema.parse(request.params);

    try {
        const requestingUserId = await getRequesterUserId(request);
        await deleteOrder(id, requestingUserId);
        return reply
            .status(200)
            .send({ message: "Pedido cancelado com sucesso" });
    } catch (error) {
        const response = handleOrderError(error, reply);
        if (response) return response;
        throw error;
    }
};
