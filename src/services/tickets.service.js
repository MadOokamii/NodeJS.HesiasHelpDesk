import { prisma } from "../db.js";

export async function createTicket(
    { title, description, priority },
    authorId
) {

    return prisma.ticket.create({
        data: {
            title,
            description,
            priority,
            authorId

        }
    });
}