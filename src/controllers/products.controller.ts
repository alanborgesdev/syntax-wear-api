import type { FastifyReply, FastifyRequest } from "fastify";
import type { ProductFilters } from "../types/index.js";
import { getProducts } from "../services/products.service.js";

export const listProducts = async (
    request: FastifyRequest<{ Querystring: ProductFilters }>,
    reply: FastifyReply,
) => {
    const result = await getProducts(request.query);
    reply.send(result);
};
