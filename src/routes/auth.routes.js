import { Router } from "express";
//Vérifier les données du formulaire
import { authSchema } from "../schemas/auth.schema.js";
//Créer un utilisateur / Vérifier les identifiants / Générer un JWT
import { register, signToken, login } from "../services/auth.service.js";
//Limiter les tentatives abusives
import { rateLimit } from "express-rate-limit";
export const router = Router(); //crée un routeur idépendant
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, //durée de la fenêtre de limitation, en millisecondes.
    limit: 15 //nombre maximal de requêtes autorisées durant cette fenêtre.
});
const cookieOptions = {
    httpOnly: true, //Empêche JavaScript côté navigateur de lire directement le cookie
    sameSite: "lax", //Limite certains envois de cookies entre sites
    maxAge: 2 * 60 * 60 * 1000 //Durée de conservation du cookie, ici deux heures
};
router.get("/login", (req, res) =>
    //router.get déclare une route http get
    //"/login" est l'adresse permettant d'accéder à la page
    res.render("login", { error: null }) //génère le html depuis login.ejs
    //error: null = indique au formulaire qu'il n'y a pas d'erreur
);

router.get("/register", (req, res) =>
    res.render("register", { error: null })
);

router.post("/login", limiter, async (req, res) => {
    const result = authSchema.safeParse(req.body);

    if (!result.success)
        return res.status(400).render("login", {
            error: "Email ou mot de passe incorrect"
        });

    try {
        const user = await login(result.data);

        res.cookie("token", signToken(user), cookieOptions)
            .redirect("/");
    } catch (err) {
        if (err.status === 401)
            return res.status(401).render("login", {
                error: err.message
            });

        throw err;
    }
});

router.post("/register", limiter, async (req, res) => {
    const result = authSchema.safeParse(req.body);

    if (!result.success)
        return res.status(400).render("register", {
            error: "Email invalide ou mot de passe trop court (8 caractères min.)"
        });

    try {
        const user = await register(result.data);

        res.cookie("token", signToken(user), cookieOptions)
            .redirect("/");
    } catch (err) {
        if (err.code === "P2002")
            //Si une personne tente de créer un compte avec une adresse déjà enregistrée, Prisma déclenche une erreur de contrainte d'unicité portant le code P2002.
            return res.status(409).render("register", {
                error: "Cet email a déjà un compte"
            });

        throw err;
    }
});

router.post("/logout", (req, res) =>
    res.clearCookie("token").redirect("/login")
);