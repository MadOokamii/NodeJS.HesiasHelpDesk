//importer la bibliothèque Express
import express from 'express'
// ici as renomme l'élément router lors de son importation en siteRouter pour éviter un conflit de nom avec l'élément router défini dans ce fichier
import {router as siteRouter} from './routes/site.routes.js'

// importer les middlewares de gestion d'erreurs
import {notFound, errorHandler} from './middlewares/errors.js'
//création de l'application en permettant son utilisation à un autre fichier
export const app = express()

// rattache le routeur siteRouter à l'application avec le préfixe /
app.use('/', siteRouter)

// importe les middlewares de gestion d'erreurs
app.use(notFound);
app.use(errorHandler);