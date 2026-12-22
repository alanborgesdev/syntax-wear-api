import type { FastifyReply, FastifyRequest } from "fastify";
import { prisma } from "../utils/prisma.js";

type JwtPayload = {
    userId: number;
};

export const requireAdmin = async (
    request: FastifyRequest,
    reply: FastifyReply,
): Promise<void> => {
    try {
        const payload = await request.jwtVerify<JwtPayload>();
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { role: true },
        });

        if (!user || user.role !== "ADMIN") {
            reply.status(403).send({
                message: "Acesso permitido somente para administradores",
            });
        }
    } catch {
        reply.status(401).send({
            message: "Token inválido ou expirado",
        });
    }
};
