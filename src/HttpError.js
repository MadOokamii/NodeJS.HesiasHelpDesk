//objectif de ce fichier : Permettre à nos services de déclencher des exceptions associées à des codes HTTP précis.

//Crée une classe réutilisable dans les autres fichiers.
export class HttpError extends Error { //extends Error : 	Hérite de la classe native Error de JavaScript.
    //Définit les paramètres nécessaires à la création de l'erreur.
    constructor(status, message) {
        //Appelle le constructeur de la classe parente Error.
        super(message);
        //Ajoute le code HTTP à l'objet d'erreur.
        this.status = status;
    }
}