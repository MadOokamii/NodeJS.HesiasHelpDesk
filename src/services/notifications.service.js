let io;

export function setSocketServer(server) {
    io = server;
}
export function notifyNewTicket() {
    io?.to("staff").emit("ticket:created");
}
export function notifyTicketUpdated(authorId) {
    io?.to("staff").to(`user:${authorId}`).emit("ticket:updated");
}
export function disconnectUser(userId) {
    io?.in(`user:${userId}`).disconnectSockets(true);
}