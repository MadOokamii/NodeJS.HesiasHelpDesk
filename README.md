# Hesias Helpdesk

## Présentation

Hesias Helpdesk est une application web de gestion de tickets d'incident réalisée dans le cadre du cours Node.js de M1 à HESIAS.

L'application permet aux utilisateurs de signaler un problème informatique, de suivre sa résolution et d'échanger avec les techniciens depuis un même espace.

Ce projet reprend les différentes notions abordées en cours : la création d'un serveur Express, la gestion d'une base de données avec Prisma, l'authentification, les droits d'accès, les API REST et la communication en temps réel.

## Technologies utilisées

- Node.js
- Express 5
- EJS pour les vues
- Prisma 7 et SQLite pour la base de données
- Zod pour la validation des données
- bcrypt pour le hachage des mots de passe
- JSON Web Token (JWT) pour l'authentification
- Socket.IO pour les mises à jour en temps réel

## Installation

### Prérequis

- Node.js version 24 ou supérieure
- npm
- Git pour récupérer le dépôt

### Récupération du projet

```bash
git clone https://github.com/MadOokamii/NodeJS.HesiasHelpDesk.git
cd NodeJS.HesiasHelpDesk
```

### Installation des dépendances

Depuis la racine du projet, exécuter :

```bash
npm ci
```

### Configuration de l'environnement

Créer un fichier `.env` à partir du fichier `.env.example`.

```env
DATABASE_URL="file:./database.db"
JWT_SECRET="VotreCleSecrete"
```

La valeur de `JWT_SECRET` doit être remplacée par une clé secrète personnelle et suffisamment robuste.

Il est possible de générer une clé aléatoire avec la commande suivante :

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Le fichier `.env` ne doit pas être publié sur GitHub.

### Initialisation de la base de données

Exécuter les commandes suivantes :

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

Ces commandes permettent d'appliquer les migrations, de générer le client Prisma et de remplir la base de données avec des données de démonstration.

Le seed crée trois utilisateurs, deux tickets et trois commentaires. Il doit être exécuté sur une base de données vide afin d'éviter les doublons.

### Démarrage de l'application

```bash
npm start
```

Pour lancer l'application en mode développement avec redémarrage automatique lors des modifications :

```bash
npm run dev
```

L'application est accessible à l'adresse suivante :

http://localhost:3000

## Comptes de démonstration

Les comptes suivants sont créés lors de l'exécution du seed.

| Rôle | Adresse email | Mot de passe |
|---|---|---|
| Administrateur | testadmin@hesias.dev | TestMotDePasse |
| Technicien | testtechnicien@hesias.dev | TestMotDePasse |
| Utilisateur | testuser@hesias.dev | TestMotDePasse |

Ces comptes sont uniquement destinés à la démonstration et aux tests de l'application.

## Fonctionnalités

### Utilisateur

Un utilisateur peut :

- Créer un compte et se connecter.
- Ouvrir un ticket en indiquant son titre, sa description et sa priorité.
- Consulter ses propres tickets.
- Filtrer ses tickets par statut.
- Publier des commentaires.
- Rouvrir un ticket résolu dont il est l'auteur.

### Technicien

Un technicien peut consulter l'ensemble des tickets, prendre en charge un ticket, modifier son statut et répondre aux utilisateurs.

Les tickets sont triés selon plusieurs critères :

1. Les tickets non assignés apparaissent en premier.
2. Les tickets sont ensuite classés par priorité décroissante.
3. À priorité égale, les tickets les plus anciens apparaissent en premier.

### Administrateur

Un administrateur dispose des fonctionnalités du technicien ainsi que d'une interface de gestion des utilisateurs.

Il peut consulter la liste des comptes, modifier leurs rôles et supprimer des utilisateurs.

Il ne peut cependant pas modifier son propre rôle ni supprimer son propre compte depuis cette interface.

## Cycle de vie d'un ticket

Un ticket suit le cycle suivant :

```text
OUVERT → EN_COURS → RESOLU → FERME
```

Un ticket passe au statut `EN_COURS` lorsqu'il est pris en charge par un technicien ou un administrateur.

Un ticket résolu peut être rouvert par son auteur. Dans ce cas, il repasse au statut `OUVERT` et n'est plus assigné à un technicien.

Un ticket fermé ne peut plus être modifié, rouvert ou commenté.

## API REST

L'application propose une API JSON permettant d'accéder aux principales fonctionnalités de gestion des tickets.

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/tickets` | Récupérer la liste des tickets accessibles à l'utilisateur |
| GET | `/api/tickets/:id` | Consulter un ticket et ses commentaires |
| POST | `/api/tickets` | Créer un ticket |
| PATCH | `/api/tickets/:id` | Modifier le statut ou prendre en charge un ticket |
| POST | `/api/tickets/:id/comments` | Ajouter un commentaire |

La liste des tickets peut être filtrée à l'aide du paramètre `status`.

Exemple :

```text
/api/tickets?status=OUVERT
```

L'API utilise les mêmes règles d'authentification et de gestion des permissions que l'interface web.

## Temps réel

L'application utilise Socket.IO pour tenir les utilisateurs informés des modifications apportées aux tickets sans avoir à recharger manuellement la page.

Les techniciens et les administrateurs voient apparaître les nouveaux tickets directement dans leur liste.

Les changements de statut et les nouveaux commentaires sont également actualisés chez les utilisateurs concernés.

## Sécurité

Plusieurs mécanismes ont été mis en place pour protéger les comptes et contrôler les actions réalisées dans l'application :

- Les mots de passe sont hachés avec bcrypt avant leur enregistrement en base de données.
- L'authentification repose sur un JWT valable deux heures, stocké dans un cookie HttpOnly.
- Les droits d'accès sont vérifiés côté serveur en fonction du rôle et de l'identité de l'utilisateur.
- Les données reçues sont validées avec Zod.
- Les tentatives de connexion et d'inscription sont limitées.
- Les secrets sont conservés dans le fichier `.env`, qui n'est pas versionné.

Un middleware centralise également la gestion des erreurs afin de renvoyer des réponses cohérentes sans exposer les détails des erreurs internes du serveur.

## Organisation du projet

```text
NodeJS.HesiasHelpDesk/
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.js
├── src/
│   ├── middlewares/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── app.js
│   ├── db.js
│   ├── HttpError.js
│   └── server.js
├── views/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.js
├── schemas.test.js
└── README.md
```

Les routes assurent la réception des requêtes HTTP, tandis que les services contiennent la logique métier et les interactions avec la base de données.

Les middlewares permettent notamment de gérer l'authentification, les permissions et les erreurs. Les schémas Zod centralisent les règles de validation des données.

## Tests automatisés

Des tests unitaires ont été ajoutés à l'aide des modules natifs `node:test` et `node:assert/strict`.

Ils peuvent être exécutés depuis la racine du projet avec la commande suivante :

```bash
npm test
```

Ces tests portent sur la validation des données avec Zod :

- La validation des données d'un ticket valide.
- Le refus d'un ticket dont le titre est vide.
- Le refus d'une priorité invalide.
- Le refus d'un identifiant de ticket négatif.
- Le refus d'un commentaire vide.
- Le refus d'un rôle vide lors d'une demande de modification.

Lors de la dernière exécution, les six tests ont été réalisés avec succès.

```text
tests 6
pass 6
fail 0
```