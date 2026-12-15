import type { FastifyInstance } from "fastify";
import { login, register } from "../controllers/auth.controller.js";

export default async function authRoutes(fastify: FastifyInstance) {
    fastify.post(
        "/register",
        {
            schema: {
                tags: ["Auth"],
                description: "Registra um novo usuário e retorna um token JWT",
                body: {
                    type: "object",
                    required: ["firstName", "lastName", "email", "password"],
                    properties: {
                        firstName: {
                            type: "string",
                            description: "Nome do usuário",
                            examples: ["Maria"],
                        },
                        lastName: {
                            type: "string",
                            description: "Sobrenome do usuário",
                            examples: ["Silva"],
                        },
                        email: {
                            type: "string",
                            format: "email",
                            description: "Email do usuário",
                        },
                        password: {
                            type: "string",
                            minLength: 6,
                            description: "Senha do usuário",
                            examples: ["senha123"],
                        },
                        cpf: {
                            type: "string",
                            description: "CPF do usuário (somente números)",
                            examples: ["12345678900"],
                        },
                        birthDate: {
                            type: "string",
                            format: "date",
                            description: "Data de nascimento (AAAA-MM-DD)",
                            examples: ["1998-05-20"],
                        },
                        phone: {
                            type: "string",
                            description:
                                "Telefone do usuário (com DDD, somente números)",
                            examples: ["11999999999"],
                        },
                    },
                },
            },
        },
        register,
    );

    fastify.post(
        "/login",
        {
            schema: {
                tags: ["Auth"],
                description: "Autentica um usuário e retorna um token JWT",
                body: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: {
                            type: "string",
                            format: "email",
                            description: "Email do usuário",
                        },
                        password: {
                            type: "string",
                            minLength: 6,
                            description: "Senha do usuário",
                            examples: ["senha123"],
                        },
                    },
                },
            },
        },
        login,
    );
}
