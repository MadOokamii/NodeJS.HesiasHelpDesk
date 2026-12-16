//Ce fichier sert à centralier les règles de validation des indentifiants

//importe la bibliothèque Zod
import * as z from 'zod';

//Définit la structure attendue
export const authSchema = z.object({
    //valide le format de l'email
    email: z.email().toLowerCase(),//toLowerCase met l'adresse en minuscules
    password: z.string().min(8), //valide le format du mot de passe (au moins 8 caractères, chaîne de caractères)
});

//le role d'un nouveau compte est déterminé par le serveur et non ce-dernier donc on ne l'ajoute pas.