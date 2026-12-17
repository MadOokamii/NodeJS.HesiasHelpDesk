import * as z from "zod";

export const createTicketSchema = z.object({
    // Validation du titre
    title: z.string().trim().min(1),
    // Validation de la description
    description: z.string().trim().min(1),
    // Validation de la priorité
    priority: z.enum(["BASSE", "NORMALE", "HAUTE"])
});

export const ticketFilterSchema = z.object({
    status: z.enum(["OUVERT", "EN_COURS", "RESOLU", "FERME"]).optional().or(z.literal(""))

});
export const ticketIdSchema = z.object({
    id: z.coerce.number().int().positive()
});

export const updateTicketStatusSchema = z.object({
    status: z.enum(["OUVERT", "EN_COURS", "RESOLU", "FERME"])
});

export const createCommentSchema = z.object({
    text: z.string().trim().min(1)
})
