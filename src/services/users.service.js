import { prisma } from "../db.js";
import { HttpError } from "../HttpError.js";
import { disconnectUser } from "./notifications.service.js";

export async function loadUsers() {
    return prisma.user.findMany({
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true
        },
        orderBy: { createdAt: "asc" }

    });
}
export async function updateUserRole({ id, role, user }) {

    if (user.role !== "ADMIN") {
        throw new HttpError(403, "Accès réservé aux administrateurs")
    }
    if (user.id === id) {
        throw new HttpError(403, "Vous ne pouvez pas modifier votre propre rôle")
    }
    try {

        const updatedUser = await prisma.user.update({
            where: { id: id },
            data: { role: role },
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true
            }
        });
        disconnectUser(id);
        return updatedUser;
    } catch (error) {

        if (error.code === "P2025") {
            throw new HttpError(404, "Utilisateur introuvable");
        }
        throw error;


    }
}

export async function deleteUser({ id, user }) {
    if (user.role !== "ADMIN") {
        throw new HttpError(403, "Accès réservé aux administrateurs")
    }
    if (user.id === id) {
        throw new HttpError(403, "Vous ne pouvez pas supprimer votre propre compte")
    }
    try {
        const deletedUser = await prisma.user.delete({
            where: { id: id },
            select: {
                id: true,
            }
        });
        disconnectUser(id);
        return deletedUser;
    } catch (error) {

        if (error.code === "P2025") {
            throw new HttpError(404, "Utilisateur introuvable");
        }
        throw error;


    }


}
