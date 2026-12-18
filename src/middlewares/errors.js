import { HttpError } from "../HttpError.js";

// Permet d'importer la fonction notFound dans un autre fichier
export function notFound(req, res) {
    // Attribue le code 404 à la réponse + la réponse prend la forme JSON    
    res.status(404).json({
        // req.methode définit la méthode HTTP utilisée (GET, POST ou autre) et req.originalUrl définit l'adresse demandée par le client avec sa chaîne de requêtes
        error: "Route introuvable"
    })
}

// middleware de gestion des erreurs errorHandler
// err = erreur qui s'est produite
// req = requête reçue 
// res = réponse à envoyer au client
// next = fonction qui permet de passer à l'étape suivante du traitement de la requête. Doit être conservé même si inutilisé car Express reconnaît un middleware gestion d'erreur grâce à ses quatre paramètres.
export function errorHandler(err, req, res, next) {

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "JSON invalide"
        });
    }
    if (err.code === "P2025") {
        return res.status(404).json({
            error: "Ressource introuvable"
        });
    }
    if (err.code === "P2003") {
        return res.status(409).json({
            error: "Contrainte de relation"
        });
    }
    if (err.code === "P2002") {
        return res.status(409).json({
            error: "Une donnée existe déjà"
        });
    }

    // L'opérateur ?? permet de définir une valeur par défaut si la valeur de gauche est null ou undefined. Ici, si err.status n'est pas défini, status prendra la valeur 500
    const errorStatus = err.status ?? err.statusCode;

    const status = Number.isInteger(errorStatus)
        && errorStatus >= 400
        && errorStatus <= 599
        ? errorStatus
        : 500;

    if (err instanceof HttpError && status < 500) {
        return res.status(status).json({
            error: err.message
        });
    }

    return res.status(status).json({
        error: status >= 500
            ? "Erreur interne du serveur"
            : "Requête invalide"
    });}