// Permet d'importer la fonction notFound dans un autre fichier
export function notFound (req, res) {
// Attribue le code 404 à la réponse + la réponse prend la forme JSON    
    res.status(404).json({
        // req.methode définit la méthode HTTP utilisée (GET, POST ou autre) et req.originalUrl définit l'adresse demandée par le client avec sa chaîne de requêtes
        error: `Route introuvable : ${req.method} ${req.originalUrl}`
        
    })
}

// middleware de gestion des erreurs errorHandler
// err = erreur qui s'est produite
// req = requête reçue 
// res = réponse à envoyer au client
// next = fonction qui permet de passer à l'étape suivante du traitement de la requête. Doit être conservé même si inutilisé car Express reconnaît un middleware gestion d'erreur grâce à ses quatre paramètres.
export function errorHandler (err, req, res, next) {
    // L'opérateur ?? permet de définir une valeur par défaut si la valeur de gauche est null ou undefined. Ici, si err.status n'est pas défini, status prendra la valeur 500
    const status = err.status ?? 500
    res.status(status).json({
        // manière plus courte d'écrire un if else : si status est égal à 500, alors error prend la valeur 'Erreur interne du serveur', sinon error prend la valeur de err.message
        error : status === 500 ? 'Erreur interne du serveur' : err.message
    })
}