// importe la fonctionnalité Router d'express
import { Router } from 'express'
import { requireAuth } from "../middlewares/auth.js";
import { createTicketSchema, ticketFilterSchema } from "../schemas/ticket.schema.js";
import { createTicket, loadTickets } from "../services/tickets.service.js";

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