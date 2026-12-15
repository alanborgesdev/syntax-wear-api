import type { FastifyInstance } from "fastify";
import { listProducts } from "../controllers/products.controller.js";
import { authenticate } from "../middlewares/auth.middlewares.js";

export default async function productRoutes(fastify: FastifyInstance) {
    fastify.addHook("onRequest", authenticate);
    fastify.get("/", listProducts);
}
