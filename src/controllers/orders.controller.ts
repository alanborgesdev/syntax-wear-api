import type { FastifyReply, FastifyRequest } from "fastify";
import type { OrderFilters } from "../types/index.js";
import { getOrderById, getOrders } from "../services/orders.service.js";
import { orderFiltersSchema, orderIdSchema } from "../utils/validators.js";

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
