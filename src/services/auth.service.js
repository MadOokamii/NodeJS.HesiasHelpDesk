// ce fichier est le composant principal de l'authentification. Il contient les fonctions de connexion et d'inscription des utilisateurs, ainsi que la génération de tokens JWT pour sécuriser les routes de l'application.

//importe :
// jwt : générer et vérifier les jetons JWT
// bcrypt : hacher et comparer les mots de passe
// prisma : interroger la base de données
// httpError : gérer les erreurs HTTP

import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { prisma } from '../db.js';
import { HttpError } from '../HttpError.js';

//fonction qui génère un token JWT pour un utilisateur donné. Le token contient l'identifiant, l'email et le rôle de l'utilisateur, et est signé avec une clé secrète définie dans les variables d'environnement. Le token expire après 2 heures.
export function signToken(user) { 
    const {id, email, role} = user;

    return jwt.sign({id, email, role}, process.env.JWT_SECRET, {expiresIn: '2h'});
}

//Cette fonction retourne le contenu vérifié du JWT ou déclenche une exception si le jeton est invalide.
export function verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ['HS256'],
    });
    }

//Fonction d'inscription
export async function register({ email, password }) { 
  const passwordHash = await bcrypt.hash(password, 12);

  return await prisma.user.create({
    data: { email, passwordHash }
  });
}

//Fonction de connexion
export async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, "Email ou mot de passe incorrect");
  }

  return user;
}