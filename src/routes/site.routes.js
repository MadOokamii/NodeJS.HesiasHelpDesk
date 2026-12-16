// importe la fonctionnalité Router d'express
import { Router } from 'express'
import { requireAuth } from "../middlewares/auth.js";
import { createTicketSchema } from "../schemas/ticket.schema.js";
import { createTicket } from "../services/tickets.service.js";

// Crée un groupe de routes utilisable depuis un autre fichier
export const router = Router()
// définit une route répondant à une requête GET
router.get('/', requireAuth, (req, res) => { // (req, res) => : Fonction éxecutée à la reception de cette requête
    // Envoie la réponse au navigateur
    res.render("index", { error: null });
})
router.post("/tickets", requireAuth, async (req, res) => {

const result = createTicketSchema.safeParse(req.body);
if (!result.success) {
    return res.status(400).render("index",{
        error: "Données du ticket invalides"
    });
}

await createTicket(result.data, req.user.id);
res.redirect("/");
});