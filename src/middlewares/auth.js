//ce fichier sert à définir les fonctions qui identifient l'utilisateur, exige une auhtentification, exige un role particulier

import { prisma } from "../db.js";
import { HttpError } from "../HttpError.js";
import { verifyToken } from "../services/auth.service.js";

//middleware loadUser
export async function loadUser(req, res, next) {
    req.user = null; //L'utilisateur est initialement considéré comme anonyme.
    const token = req.cookies.token; //Récupère le JWT stocké dans le cookie.
    let payload = null;
    if (token) { //Vérifie la présence d'un jeton.
        try {
            payload = verifyToken(token);      //verifyToken : Vérifie sa signature et son expiration.
            //req.user : Stocke les informations de l'utilisateur pour cette requête.
        } catch { //Intercepte une erreur de vérification.
            res.clearCookie("token"); //Demande au navigateur de supprimer le cookie invalide.
        }
    }
    if (payload && Number.isInteger(payload.id)) {
        const account = await prisma.user.findUnique({
            where: {
                id: payload.id
            },
            select: {
                id: true,
                email: true,
                role: true
            }

        });
        req.user = account;
        if (!account) {
            res.clearCookie("token");
        }
    }

    res.locals.user = req.user; //Rend l'utilisateur accessible aux templates EJS.
    next(); //Poursuit le traitement de la requête.
}

//middleware requireAuth
//Ce middleware vérifie que l'utilisateur est connecté avant de lui permettre d'accéder à une fonctionnalité.
export function requireAuth(req, res, next) {
    if (req.user) return next();

    if (req.originalUrl.startsWith("/api")) //méthode JavaScript qui vérifie si une chaîne de caractères commence par une valeur particulière.
        throw new HttpError(401, "Connexion requise");

    res.redirect("/login");
}

//middleware requireRole
//fonction d'ordre supérieur : retourne un middleware configurable.
export function requireRole(role) {
    return (req, res, next) => {
        if (req.user.role !== role)
            throw new HttpError(403, "Accès réservé");

        next();
    };
}

