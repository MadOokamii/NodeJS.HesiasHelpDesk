//Executer avec node --test
import { createCommentSchema, createTicketSchema, ticketIdSchema } from "./src/schemas/ticket.schema.js";
import { updateUserRoleSchema } from "./src/schemas/user.schema.js";
import { test } from "node:test";
import assert from "node:assert/strict";

// test() définit un test 
//La première parenthèse définit le comportement testé
//l'accolade comprend la fonction executée pendant le test
test("Ticket valide", () => {
    const result = createTicketSchema.safeParse({
        title: "Ticket",
        description: "Un ticket",
        priority:"HAUTE"
    }) ;
    //Compare le résultat obtenu à celui attendu
    assert.strictEqual(result.success, true);
});

test("Un ticket ne peut pas être construit avec un titre vide", () => {
const result = createTicketSchema.safeParse({
    title: "",
    description: "test",
    priority: "BASSE"
});
assert.strictEqual(result.success, false);});

test("Présence d'une propriété invalide bloquante", () => {
const result = createTicketSchema.safeParse({
    title: "12élèves",
    description:"test2",
    priority:"DOUBLE"
})
assert.strictEqual(result.success, false);});

test("Identifiant négatif interdit", () => {
const result = ticketIdSchema.safeParse({
    id: -12
})
assert.strictEqual(result.success, false);});

test("Commentaire vide impossible", () => {
const result = createCommentSchema.safeParse({
    text: ""
})
assert.strictEqual(result.success, false);});

test("Absence de rôle bloquante", () => {
    const result = updateUserRoleSchema.safeParse({
        role: ""
    })
    assert.strictEqual(result.success, false);});
