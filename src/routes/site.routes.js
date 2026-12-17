// importe la fonctionnalité Router d'express
import { Router } from 'express'
import { requireAuth } from "../middlewares/auth.js";
import { createCommentSchema, updateTicketStatusSchema, createTicketSchema, ticketFilterSchema, ticketIdSchema } from "../schemas/ticket.schema.js";
import { createComment, updateTicketStatus, createTicket, loadTickets, loadTicket, assignTicket } from "../services/tickets.service.js";
import { HttpError } from "../HttpError.js";

// Crée un groupe de routes utilisable depuis un autre fichier
export const router = Router()
// définit une route répondant à une requête GET
router.get('/', requireAuth, async (req, res) => { // (req, res) => : Fonction éxecutée à la reception de cette requête
    // Envoie la réponse au navigateur
    const result = ticketFilterSchema.safeParse(req.query);

    if (!result.success) {
        return res.status(400).render("index", {
            error: "Statut du ticket invalide",
            tickets: [],
            status: ""
        },
        );
    }
    const tickets = await loadTickets({
        user: req.user,
        status: result.data.status
    });
    res.render("index", {
        error: null,
        tickets: tickets,
        status: result.data.status ?? ""
    });
})
router.post("/tickets", requireAuth, async (req, res) => {

    const result = createTicketSchema.safeParse(req.body);
    if (!result.success) {
        const tickets = await loadTickets({
            user: req.user
        });
        return res.status(400).render("index", {
            error: "Données du ticket invalides",
            tickets: tickets,
            status: ""
        });
    }

    await createTicket(result.data, req.user.id);
    res.redirect("/");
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
    res.render("ticket", {
        error: null,
        ticket: ticket
    });
});

router.post("/tickets/:id/assign", requireAuth, async (req, res) => {

    const result = ticketIdSchema.safeParse(req.params);
    if (!result.success) {
        throw new HttpError(400, "Identifiant du ticket invalide");
    }
    const ticket = await assignTicket({ id: result.data.id, user: req.user });

    res.redirect(`/tickets/${ticket.id}`);
});

router.post("/tickets/:id/status", requireAuth, async (req, res) => {


    const idResult = ticketIdSchema.safeParse(req.params);

    const statusResult = updateTicketStatusSchema.safeParse(req.body);
  
    console.log("Données reçues :", req.body);
    console.log("Validation Zod :", statusResult);
    if (!idResult.success) { throw new HttpError(400, "Identifiant du ticket invalide") }
    if (!statusResult.success) { throw new HttpError(400, "Statut du ticket invalide") }

    const ticket = await updateTicketStatus({
        id: idResult.data.id,
        user: req.user,
        status: statusResult.data.status
    });

    res.redirect(`/tickets/${ticket.id}`);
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

res.redirect(`/tickets/${comment.ticketId}`);
});