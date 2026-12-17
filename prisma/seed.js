// importe la configuration des variables d'environnement à partir du fichier .env
import "dotenv/config";
import { prisma } from "../src/db.js";
import bcrypt from "bcrypt";
// try : tente d'exécuter le code à l'intérieur du bloc try. Si une erreur se produit, le contrôle passe au bloc catch.
try {

    console.log("Début de l'opération de seed de la base de données...");
    // Vérifie si les tables contiennent déjà des données
    // afin d'éviter les doublons et les conflits d'unicité.    
    const numberOfUsers = await prisma.user.count();
    const numberOfTickets = await prisma.ticket.count();
    const numberOfComments = await prisma.comment.count();
    // Si la base de données contient déjà des données, le script de seed ne sera pas exécuté pour éviter d'écraser les données existantes.
    if (numberOfUsers > 0 || numberOfTickets > 0 || numberOfComments > 0) {
        console.error("La base de données contient déjà des données.");
        throw new Error("La base de données contient déjà des données. Le script de seed n'a pas été exécuté.");
    }
    // Sinon, le script de seed sera exécuté pour remplir la base de données avec des données de test.
    else {
        console.log("La base de données est vide. Le script de seed va être exécuté.");
    }
    // Hachage du mot de passe commun aux comptes de test
    // avec un facteur de coût bcrypt de 12.
    const passwordHash = await bcrypt.hash("TestMotDePasse", 12);
    // admin test
    const admin = await prisma.user.create({
        data: {
            email: "testadmin@hesias.dev",
            passwordHash,
            role: "ADMIN"
        },
    });
    // technicien test
    const technicien = await prisma.user.create({
        data: {
            email: "testtechnicien@hesias.dev",
            passwordHash,
            role: "TECH"
        },
    });
    // utilisateur test
    const user = await prisma.user.create({
        data: {
            email: "testuser@hesias.dev",
            passwordHash,
            role: "USER"
        },
    });
    // ticket test
    const ticket1 = await prisma.ticket.create({
        data: {
            title: "Test Ticket",
            description: "ticket de test",
            status: "OUVERT",
            authorId: user.id,
            priority: "HAUTE",

        },
    });
    // ticket test 2
    const ticket2 = await prisma.ticket.create({
        data: {
            title: "Test Ticket 2",
            description: "ticket de test 2",
            status: "EN_COURS",
            authorId: user.id,
            priority: "NORMALE",
            technicianId: technicien.id
        },
    });
    // commentaire test
    const comment1 = await prisma.comment.create({
        data: {
            text: "Commentaire test1 user",
            authorId: user.id,
            ticketId: ticket1.id
        }
    });
    // commentaire test 2
    const comment2 = await prisma.comment.create({
        data: {
            text: "Commentaire test2 utilisateur",
            authorId: user.id,
            ticketId: ticket2.id
        }
    });
    // commentaire test 3
    const comment3 = await prisma.comment.create({
        data: {
            text: "Commentaire test2 technicien",
            authorId: technicien.id,
            ticketId: ticket2.id
        }
    });
    console.log("Opération de seed de la base de données terminée avec succès.");
    // catch : erreur lors de l'opération de seed de la base de données. Intervient si la base de données contient déjà des données ou si une autre erreur se produit lors de l'opération de seed.
} catch (error) {
    console.error("Erreur lors de l'opération de seed de la base de données.");
    process.exitCode = 1; // Indique un échec à la fin du processus
    // finally : s'exécute après le try et le catch, que l'opération de seed ait réussi ou échoué. Permet de fermer la connexion à la base de données proprement.
} finally {
    console.log("Fermeture de la connexion à la base de données...");
    // Ferme la connexion Prisma pour libérer
    // les ressources utilisées par le client.
    await prisma.$disconnect();
}