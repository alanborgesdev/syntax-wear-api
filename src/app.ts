// Require the framework and instantiate it

// ESM
import helmet from "@fastify/helmet";
import "dotenv/config";
import cors from "@fastify/cors";
import Fastify from "fastify";
import { request } from "node:http";
import { uptime } from "node:process";
import { timeStamp } from "node:console";

const PORT = parseInt(process.env.PORT ?? "3000");

const fastify = Fastify({
    logger: true,
});

fastify.register(cors, {
    origin: true,
    credentials: true,
});

fastify.register(helmet, {
    contentSecurityPolicy: false,
});

// Declare a route
fastify.get("/", async (request, reply) => {
    return {
        message: "E-commerce Syntax Wear API",
        version: "1.0.0",
        status: "Running",
    };
});

fastify.get("/health", async (request, reply) => {
    return {
        status: "ok",
        timeStamp: new Date().toISOString(),
    };
});

// Run the server!
fastify.listen({ port: PORT }, function (err, address) {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
    // Server is now listening on ${address}
});

export default fastify;
