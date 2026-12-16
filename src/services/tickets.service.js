import { prisma } from "../db.js";

const priorityOrder = {
    HAUTE: 3,
    NORMALE: 2,
    BASSE: 1
};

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

export async function loadTickets({ user, status }) {
    const where = {};

    if (status) {
        where.status = status;
    }
    if (user.role === "ADMIN" || user.role === "TECH") {

        const tickets = await prisma.ticket.findMany({
            where,
            include: { _count: { select: { comments: true } } },
            orderBy: { createdAt: "asc" }
        });

        tickets.sort((a, b) => {
            const aUnassigned = a.technicianId === null;
            const bUnassigned = b.technicianId === null;

            if (aUnassigned && !bUnassigned){
                return -1;
            }
            if (!aUnassigned && bUnassigned){
                return 1;
            }
            
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });

        return tickets;

    } else {
        where.authorId = user.id;
        return prisma.ticket.findMany({
            where,
            include: { _count: { select: { comments: true } } },
            orderBy: { createdAt: "asc" }
        });
    }
}
