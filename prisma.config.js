// charge les variables d'environnement > contenu du dossier .env pour que Node.js puisse accéder aux variables déclarées dedans.  
import "dotenv/config";
// importation de la configuration de Prisma : importe la fonction qui permet de définir la configuration de Prisma
import {defineConfig} from "prisma/config";
// exporte la configuration de Prisma pour qu'elle soit utilisable dans un autre fichier
export default defineConfig({
    // définit le chemin vers le fichier de schéma Prisma
    schema: "prisma/schema.prisma",
    // définit le chemin vers le dossier de migrations et le script de seed
    // migration = modification versionnée de la structure de la base de données 
    // seed = rempli automatiquement la base de données
    migrations: {
        path: "prisma/migrations",
        seed: "node prisma/seed.js"
    },
    // emplacement de la base de données et type de base de données utilisé. Ici, on utilise SQLite avec un fichier database.db
    datasource: {
        url: process.env.DATABASE_URL,
    },
});