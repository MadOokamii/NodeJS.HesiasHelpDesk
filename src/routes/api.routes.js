import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { createCommentSchema, updateTicketStatusSchema, createTicketSchema, ticketFilterSchema, ticketIdSchema } from "../schemas/ticket.schema.js";
import { createComment, updateTicketStatus, createTicket, loadTickets, loadTicket, assignTicket } from "../services/tickets.service.js";
import { HttpError } from "../HttpError.js";

export const router = Router();

router.get("/tickets", requireAuth, async (req, res) => {

    const result = ticketFilterSchema.safeParse(req.query);

    if (!result.success) { throw new HttpError(400, "Statut du ticket invalide") }
    const tickets = await loadTickets({
        user: req.user,
        status: result.data.status
    });
    res.json(tickets);
});
router.get("/tickets/:id", requireAuth, async (req, res) => {
    const result = ticketIdSchema.safeParse(req.params);
    if (!result.success) {
        throw new HttpError(400, "Identifiant du ticket invalide");

    }
    const ticket = await loadTicket({
        id: result.data.id,
        user: req.user
    })
    res.json(ticket);
});

router.post("/tickets", requireAuth, async (req, res) => {

    const result = createTicketSchema.safeParse(req.body);

    if (!result.success) {
        throw new HttpError(400, "Données du ticket invalides");

    }
    const ticket = await createTicket(result.data, req.user.id);

    res.status(201).json(ticket)
});

router.patch("/tickets/:id", requireAuth, async (req, res) => {

    const idResult = ticketIdSchema.safeParse(req.params);
    const statusResult = updateTicketStatusSchema.safeParse(req.body);

    if (!idResult.success) { throw new HttpError(400, "Identifiant du ticket invalide") }
    if (!statusResult.success) { throw new HttpError(400, "Statut du ticket invalide") }

    let ticket;

    if (statusResult.data.status === "EN_COURS") {

        ticket = await assignTicket({
            id: idResult.data.id,
            user: req.user,
        });
    } else {

        ticket = await updateTicketStatus({
            id: idResult.data.id,
            user: req.user,
            status: statusResult.data.status
        });
    }

    res.json(ticket);
    });

router.post("/tickets/:id/comments", requireAuth, async (req, res) => {
    const idResult = ticketIdSchema.safeParse(req.params);
    const commentResult = createCommentSchema.safeParse(req.body);

    if (!idResult.success) {
        throw new HttpError(400, "Identifiant du ticket invalide");
    }

    if (!commentResult.success) {
        throw new HttpError(400, "Commentaire invalide");
    }

    const comment = await createComment({
        id: idResult.data.id,
        user: req.user,
        text: commentResult.data.text
    });

    res.status(201).json(comment);
});