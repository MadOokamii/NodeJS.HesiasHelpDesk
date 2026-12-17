import * as z from "zod";

export const userIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const updateUserRoleSchema = z.object({
    role: z.enum(["USER", "TECH", "ADMIN"])
});