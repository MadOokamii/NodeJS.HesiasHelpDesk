# Hesias Helpdesk

## Présentation

Hesias Helpdesk est une application web de gestion de tickets d'incident réalisée dans le cadre du module Node.js à HESIAS.

L'objectif est de permettre aux utilisateurs de signaler un problème informatique, de suivre sa résolution et d'échanger avec les techniciens directement depuis l'application.

Le projet reprend les différentes notions abordées en cours, notamment la création d'un serveur Express, la gestion d'une base de données avec Prisma, l'authentification, les droits d'accès, les API REST et la communication en temps réel.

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

### Installation des dépendances

Depuis la racine du projet :

```bash
npm ci
```

### Configuration de l'environnement

Créer un fichier `.env` à partir du fichier `.env.example`.

```env
DATABASE_URL="file:./database.db"
JWT_SECRET="VotreCleSecrete"
```

La valeur de `JWT_SECRET` doit être remplacée par une clé secrète personnelle suffisamment longue.

Il est possible de générer une clé aléatoire avec la commande suivante :

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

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

L'application est accessible à l'adresse :

http://localhost:3000

## Comptes de démonstration

Les comptes suivants sont créés lors de l'exécution du seed.

| Rôle | Adresse email | Mot de passe |
|---|---|---|
| Administrateur | testadmin@hesias.dev | TestMotDePasse |
| Technicien | testtechnicien@hesias.dev | TestMotDePasse |
| Utilisateur | testuser@hesias.dev | TestMotDePasse |

Ces comptes sont uniquement destinés à la démonstration de l'application.

## Fonctionnalités

### Utilisateur

Un utilisateur peut créer un compte, se connecter, ouvrir un ticket, consulter ses propres tickets et les filtrer par statut. Il peut également publier des commentaires et rouvrir un ticket résolu.

### Technicien

Un technicien peut consulter l'ensemble des tickets, prendre en charge un ticket, modifier son statut et répondre aux utilisateurs.

Les tickets sont triés en donnant la priorité aux tickets non assignés, puis selon leur priorité et leur date de création.

### Administrateur

Un administrateur dispose des fonctionnalités du technicien ainsi que d'une interface permettant de consulter les comptes, de modifier leurs rôles et de supprimer des utilisateurs.

Il ne peut pas modifier son propre rôle ni supprimer son propre compte depuis cette interface.

## Cycle de vie d'un ticket

Un ticket suit le cycle suivant :

```text
OUVERT → EN_COURS → RESOLU → FERME
```

Un ticket résolu peut être rouvert par son auteur.

Un ticket fermé ne peut plus être modifié, rouvert ou commenté.

## API REST

L'application propose également une API JSON permettant d'accéder aux principales fonctionnalités de gestion des tickets.

| Méthode | Route | Description |
|---|---|---|
| GET | /api/tickets | Récupérer la liste des tickets |
| GET | /api/tickets/:id | Consulter un ticket et ses commentaires |
| POST | /api/tickets | Créer un ticket |
| PATCH | /api/tickets/:id | Modifier le statut ou prendre en charge un ticket |
| POST | /api/tickets/:id/comments | Ajouter un commentaire |

La liste des tickets peut être filtrée à l'aide du paramètre `status`.

