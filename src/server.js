//

//récupère le fichier .env
import "dotenv/config";

//récupère notre application
import { app } from './app.js'

//définit le port d'écoute par 3000 si pas déjà définit
const port = process.env.PORT ?? 3000
//démarre le serveur
app.listen(port, () => {
  console.log(`Serveur démarré : http://localhost:${port}`)
})

