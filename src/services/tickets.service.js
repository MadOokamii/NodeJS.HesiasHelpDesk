import { prisma } from "../db.js";
import { HttpError } from "../HttpError.js";
import { notifyNewTicket, notifyTicketUpdated } from "./notifications.service.js";
const priorityOrder = {
    HAUTE: 3,
    NORMALE: 2,
    BASSE: 1
};

export async function createTicket(
    { title, description, priority },
    authorId
) {

    const ticket = await prisma.ticket.create({
        data: {
            title,
            description,
            priority,
            authorId

        }
    });
    notifyNewTicket();
    return ticket;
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

            if (aUnassigned && !bUnassigned) {
                return -1;
            }
            if (!aUnassigned && bUnassigned) {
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
export async function loadTicket({ id, user }) {
    const ticket = await prisma.ticket.findUnique({
        where: {
            id: id
        },
        include: {
            author: {
                select: {
                    id: true,
                    email: true
                }
            },
            technician: {
                select: {
                    id: true,
                    email: true
                }
            },
            comments: {
                include: {
                    author: {
                        select: {
                            id: true,
                            email: true

                        }
                    }

                },
                orderBy: {
                    createdAt: "asc"
                }
            }
        }
    });
    if (!ticket) {
        throw new HttpError(404, "Ticket introuvable");
    }

    if (user.role === "USER" && ticket.authorId !== user.id) {
        throw new HttpError(403, "Accès interdit");
    }

    return ticket;
}
export async function assignTicket({ id, user }) {
    if (user.role !== "TECH" && user.role !== "ADMIN") {
        throw new HttpError(403, "Accès réservé aux techniciens et administrateurs");
    }
    const ticket = await loadTicket(
        {
            id: id,
            user: user
        }
    )
    if (ticket.status === "FERME" || ticket.status === "RESOLU") {
        throw new HttpError(409, "Ce ticket ne peut pas être pris en charge");
    }
    if (ticket.technicianId !== null && ticket.technicianId !== user.id && user.role !== "ADMIN") {
        throw new HttpError(403, "Ce ticket est déjà assigné à un autre technicien");
    }
    try {
        const updatedTicket = await prisma.ticket.update({
            where: {
                id: ticket.id,
                status: ticket.status,
                technicianId: ticket.technicianId
            },
            data: {
                technicianId: user.id,
                status: "EN_COURS"
            }
        });
        notifyTicketUpdated(updatedTicket.authorId);
        return updatedTicket;
    } catch (error) {
        if (error.code === "P2025") {
            throw new HttpError(409, "Le ticket a été modifié ou supprimé. Actualisez la page.");

        }

        throw error;
    }
}
export async function updateTicketStatus({ id, user, status }) {
    const ticket = await loadTicket({
        id: id,
        user: user
    });
    if (ticket.status === "FERME") {
        throw new HttpError(409, "Un ticket fermé ne peut plus être modifié")
    }
    const isReopening = ticket.status === "RESOLU" && status === "OUVERT";
    if (isReopening) {

        if (ticket.authorId !== user.id)
            throw new HttpError(403, "Seul l'auteur peut rouvrir ce ticket")
    } else {

        if (user.role !== "ADMIN" && user.role !== "TECH")
            throw new HttpError(403, "Seul un technicien ou administrateur peut modifier le statut de ce ticket")
    }
    const isValidTransition = (ticket.status === "EN_COURS" && status === "RESOLU") || (ticket.status === "RESOLU" && status === "FERME") ||
        isReopening;
    if (!isValidTransition) {
        throw new HttpError(409, "Transition de statut interdite")
    }
    const data = {
        status: status
    };

    if (isReopening) {
        data.technicianId = null;
    }

    try {
        const updatedTicket = await prisma.ticket.update({
            where: {
                id: ticket.id,
                status: ticket.status,
                technicianId: ticket.technicianId
            },
            data: data
        });
        notifyTicketUpdated(updatedTicket.authorId);
        return updatedTicket;
    } catch (error) {
        if (error.code === "P2025") {
            throw new HttpError(409, "Le ticket a été modifié ou supprimé. Actualisez la page.");

        }

        throw error;

    }

}
export async function createComment({ id, user, text }) {
    const ticket = await loadTicket({
        id: id,
        user: user,
    });
    if (ticket.status === "FERME") {
        throw new HttpError(409, "Impossible de commenter un ticket fermé");
    }

    const comment = await prisma.$transaction(async (tx) => {

        const result = await tx.ticket.updateMany({
            where: { id: ticket.id, status: { not: "FERME" } },
            data: { updatedAt: new Date() }
        });
        if (result.count === 0) { throw new HttpError(409, "Le ticket a été fermé ou supprimé entre-temps") }
        return tx.comment.create({
            data: {
                text: text,
                authorId: user.id,
                ticketId: ticket.id
            }
        });
    });
    notifyTicketUpdated(ticket.authorId);
    return comment;
}