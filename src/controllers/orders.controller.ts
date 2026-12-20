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

export const listOrders = async (
    request: FastifyRequest<{ Querystring: OrderFilters }>,
    reply: FastifyReply,
) => {
    const filters = orderFiltersSchema.parse(request.query);
    const result = await getOrders(filters);
    reply.status(200).send(result);
};

export const getOrder = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = orderIdSchema.parse(request.params);
    try {
        const order = await getOrderById(id);
        return reply.status(200).send(order);
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Pedido não encontrado"
        ) {
            return reply.status(404).send({ message: error.message });
        }

        throw error;
    }
};

export const createNewOrder = async (
    request: FastifyRequest<{ Body: CreateOrder }>,
    reply: FastifyReply,
) => {
    const data = createOrderSchema.parse(request.body);
    const order = await createOrder(data);

    reply.status(201).send({
        message: "Pedido criado com sucesso",
        orderId: order.id,
    });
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
        const order = await updateOrder(id, data);
        return reply.status(200).send(order);
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Pedido não encontrado"
        ) {
            return reply.status(404).send({ message: error.message });
        }

        throw error;
    }
};

export const deleteExistingOrder = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
) => {
    const { id } = orderIdSchema.parse(request.params);

    try {
        await deleteOrder(id);
        return reply
            .status(200)
            .send({ message: "Pedido cancelado com sucesso" });
    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "Pedido não encontrado"
        ) {
            return reply.status(404).send({ message: error.message });
        }

        throw error;
    }
};
