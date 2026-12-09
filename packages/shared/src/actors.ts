import { z } from "zod";
import { agentIdSchema, connectorIdSchema, userIdSchema } from "./domain/identifiers.js";

export const actorSchema = z.discriminatedUnion("category", [
  z.object({ category: z.literal("human"), userId: userIdSchema }).strict(),
  z.object({ category: z.literal("agent"), agentId: agentIdSchema }).strict(),
  z.object({ category: z.literal("connector"), connectorId: connectorIdSchema }).strict(),
  z.object({ category: z.literal("system") }).strict(),
  z.object({ category: z.literal("worker"), serviceId: z.string().trim().min(1).max(100) }).strict(),
]);

export type Actor = z.infer<typeof actorSchema>;
