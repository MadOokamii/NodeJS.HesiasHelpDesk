//
import { setSocketServer } from "./services/notifications.service.js";
//récupère le fichier .env
import "dotenv/config";

//récupère notre application
import { app } from './app.js'

//
import { createServer } from "node:http";
import { Server } from "socket.io";

import cookieParser from "cookie-parser";
import { verifyToken } from "./services/auth.service.js";
import { prisma } from "./db.js";


const httpServer = createServer(app);
const io = new Server(httpServer);
setSocketServer(io);
io.engine.use(cookieParser());

io.use(async (socket, next) => {
  try {
    const token = socket.request.cookies?.token;

    if (!token) {
      return next(new Error("Connexion requise"));
    }

    const payload = verifyToken(token);

    // Récupérer l'utilisateur en base de données
    const userExist = await prisma.user.findUnique({
      where: {
        id: payload.id
      },
      select: {
        id: true,
        email: true,
        role: true
      }
    });
    // Vérifier que son compte existe toujours
    if (!userExist) {
      return next(new Error("Connexion refusée"))
    }
    // Enregistrer son identité dans socket.data.user
    socket.data.user = userExist;
    socket.data.expiresAt = payload.exp * 1000;
    next();

  } catch (error) {
    next(new Error("Connexion refusée"));
  }
});

io.on("connection", (socket) => {

  const user = socket.data.user;

  socket.join(`user:${user.id}`);

  if (user.role === "ADMIN" || user.role === "TECH") {
    socket.join("staff");
  }

  const remainingTime = socket.data.expiresAt - Date.now();

  const expirationTimer = setTimeout(() => {
    socket.disconnect(true);
  }, Math.max(0, remainingTime));

  socket.on("disconnect", () => {
    clearTimeout(expirationTimer);
  });
});



//définit le port d'écoute par 3000 si pas déjà définit
const port = process.env.PORT ?? 3000
//démarre le serveur
httpServer.listen(port, () => {
  console.log(`Serveur démarré : http://localhost:${port}`)
})

