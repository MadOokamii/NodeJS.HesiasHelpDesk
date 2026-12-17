//importer la bibliothèque Express
import express from 'express'
// ici as renomme l'élément router lors de son importation en siteRouter pour éviter un conflit de nom avec l'élément router défini dans ce fichier
import { router as siteRouter } from './routes/site.routes.js'
import { router as authRouter } from './routes/auth.routes.js'
// importer les middlewares de gestion d'erreurs
import { notFound, errorHandler } from './middlewares/errors.js'

//établi un chemin vers le dossier views
import path from "node:path";
//permet à Express de lire les cookies
import cookieParser from 'cookie-parser';
//utilise le middleware du même nom
import { loadUser } from "./middlewares/auth.js";

import { router as apiRouter } from "./routes/api.routes.js";
import { router as adminRouter } from "./routes/admin.routes.js";

//création de l'application en permettant son utilisation à un autre fichier
export const app = express()

//configurer ejs
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "..", "views"));

app.use(express.json()); //requête JSON envoyée par l'API
app.use(express.urlencoded()); //identifiants d'un formulaire HTML
app.use(cookieParser()); //cookie contenant le JWT

app.use(loadUser); //identité de l'utilisateur connecté
//rattache le routeur authRouter à l'application avec le préfixe /
app.use("/", authRouter);
// rattache le routeur siteRouter à l'application avec le préfixe /
app.use('/', siteRouter)


app.use("/", adminRouter);

app.use("/api", apiRouter);


// importe les middlewares de gestion d'erreurs
app.use(notFound);
app.use(errorHandler);

