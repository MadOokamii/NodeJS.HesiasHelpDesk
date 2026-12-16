// importe la fonctionnalité Router d'express
import {Router} from 'express'
import { requireAuth } from "../middlewares/auth.js";

// Crée un groupe de routes utilisable depuis un autre fichier
export const router = Router()
// définit une route répondant à une requête GET
router.get('/', requireAuth, (req, res) => { // (req, res) => : Fonction éxecutée à la reception de cette requête
// Envoie la réponse au navigateur
    user: req.user,
    res.render("index")
})