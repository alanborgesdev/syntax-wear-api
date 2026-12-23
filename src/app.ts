// Require the framework and instantiate it

// ESM
import helmet from "@fastify/helmet";
import "dotenv/config";
import cors from "@fastify/cors";
import Fastify, { type FastifyError } from "fastify";
import productRoutes from "./routes/products.routes.js";
import swagger from "@fastify/swagger";
import scalar from "@scalar/fastify-api-reference";
import jwt from "@fastify/jwt";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/categories.routes.js";
import orderRoutes from "./routes/orders.routes.js";
import { errorHandler } from "./middlewares/error.midddleware.js";

const PORT = parseInt(process.env.PORT ?? "3000");

const fastify = Fastify({
    logger: {
        level: process.env.LOG_LEVEL ?? "info",
        redact: {
            paths: [
                "req.body",
                "req.headers.authorization",
                "req.headers.cookie",
                "req.headers['set-cookie']",
                "res.headers['set-cookie']",
            ],
            censor: "[REDACTED]",
        },
        serializers: {
            req(request) {
                return {
                    method: request.method,
                    url: request.url.split("?")[0] ?? request.url,
                };
            },
            res(reply) {
                return {
                    statusCode: reply.statusCode,
                };
            },
            err(error) {
                return {
                    type: error.name,
                    message: "Request failed",
                    stack: error.stack?.split("\n").slice(1).join("\n") ?? "",
                    ...(error.code ? { code: error.code } : {}),
                };
            },
        },
    },
});

fastify.register(jwt, {
    secret: process.env.JWT_SECRET!,
});

fastify.register(cors, {
    origin: true,
    credentials: true,
});

fastify.register(helmet, {
    contentSecurityPolicy: false,
});

fastify.register(swagger, {
    openapi: {
        openapi: "3.0.0",
        info: {
            title: "Syntax Wear API",
            description: "API para o e-commerce Syntax Wear",
            version: "1.0.0",
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: "Servidor de desenvolvimento",
            },
        ],
        tags: [
            { name: "Products" },
            { name: "Categories" },
            { name: "Orders" },
            { name: "Auth" },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Autenticação via token JWT",
                },
            },
        },
    },
});

fastify.register(scalar, {
    routePrefix: "/api-docs",
    configuration: {
        theme: "dark",
    },
});

fastify.register(productRoutes, { prefix: "/products" });

fastify.register(categoryRoutes, { prefix: "/categories" });

fastify.register(orderRoutes, { prefix: "/orders" });

fastify.register(authRoutes, { prefix: "/auth" });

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

fastify.setErrorHandler(errorHandler);

// Run the server!
fastify.listen({ port: PORT }, function (err, address) {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
    // Server is now listening on ${address}
});

export default fastify;
