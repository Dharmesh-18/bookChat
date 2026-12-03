import { QueryCtx, MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { ConvexError } from "convex/values";
import { verifyJwt } from "./jwt";

export async function requireUser(
  ctx: QueryCtx | MutationCtx,
  token?: string
) {
  if (!token) {
    throw new ConvexError("UNAUTHORIZED: Please sign in to continue.");
  }

  const payload = await verifyJwt(token);
  if (!payload) {
    throw new ConvexError("UNAUTHORIZED: Session expired or invalid. Please sign in again.");
  }

  const user = await ctx.db.get(payload.userId as Id<"users">);
  if (!user) {
    throw new ConvexError("UNAUTHORIZED: User not found.");
  }

  return user;
}