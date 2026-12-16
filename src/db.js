// importe la classe provenant d'une dépendance installée avec npm > adaptateur qui permet au client prisma de communiquer avec notre moteur de base de données SQlite
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
// appelle un fichier local généré par la commande npx prisma generate > client.ts contient le client généré
import { PrismaClient } from "../generated/prisma/client.ts";
// crée un objet à partir de la classe PrismaBetterSqlite3 
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL });
// Crée et exporte le client Prisma en utilisant l'adaptateur pour SQLite. Le client Prisma est utilisé pour interagir avec la base de données.
export const prisma = new PrismaClient({ adapter });