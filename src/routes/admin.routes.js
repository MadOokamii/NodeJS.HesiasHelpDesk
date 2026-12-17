import { Router } from "express";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { userIdSchema, updateUserRoleSchema } from "../schemas/user.schema.js";
import { loadUsers, updateUserRole, deleteUser } from "../services/users.service.js";
import { HttpError } from "../HttpError.js";

export const router = Router();
router.get("/admin", requireAuth, requireRole("ADMIN"), async (req, res) => {

    const users = await loadUsers();
    res.render("admin", {
        error: null,
        users: users,
    });

});
router.post("/admin/users/:id/role", requireAuth, requireRole("ADMIN"), async (req, res) => {

    const idResult = userIdSchema.safeParse(req.params);
    const roleResult = updateUserRoleSchema.safeParse(req.body);

    if (!idResult.success) {
        throw new HttpError(400, "Identifiant utilisateur invalide",
        );
    }
    if (!roleResult.success) {
        throw new HttpError(400, "Rôle invalide");
    }

    await updateUserRole({
        id: idResult.data.id,
        role: roleResult.data.role,
        user: req.user
    });
    res.redirect("/admin");
});
router.post("/admin/users/:id/delete", requireAuth, requireRole("ADMIN"), async (req, res) => {

    const idResult = userIdSchema.safeParse(req.params);

    if (!idResult.success) {
        throw new HttpError(400, "Identifiant utilisateur invalide");
    }

    await deleteUser({
        id: idResult.data.id,
        user: req.user
    });
    res.redirect("/admin");
});