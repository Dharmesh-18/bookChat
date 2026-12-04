import { mutation, query, internalMutation } from "../_generated/server";
import { type Id } from "../_generated/dataModel";
import { v } from "convex/values";
import { signJwt, verifyJwt } from "./jwt";
import { requireUser } from "./sessionHelper";

export const upsertOAuthUser = internalMutation({
  args: {
    provider: v.string(),
    providerAccountId: v.string(),
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .first();

    let userId = existingUser?._id;
    const tier: "free" | "pro" = existingUser?.tier ?? "free";

    if (existingUser) {
      await ctx.db.patch(existingUser._id, {
        name: args.name,
        avatarUrl: args.avatarUrl ?? existingUser.avatarUrl,
      });
    } else {
      userId = await ctx.db.insert("users", {
        email: args.email,
        name: args.name,
        avatarUrl: args.avatarUrl,
        authProvider: args.provider,
        providerAccountId: args.providerAccountId,
        tier: "free",
        theme: "light",
        createdAt: Date.now(),
      });
    }

    // Issue 30-day Stateless JWT
    const token = await signJwt({
      userId: userId!,
      email: args.email,
    });

    return {
      token,
      user: {
        id: userId!,
        name: args.name,
        email: args.email,
        tier,
        role: existingUser?.role ?? "user",
      },
    };
  },
});

export const getMe = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return null;

    const payload = await verifyJwt(args.token);
    if (!payload) return null;

    const user = await ctx.db.get(payload.userId as Id<"users">);
    if (!user) return null;

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      tier: user.tier,
      theme: user.theme ?? "light",
      role: user.role ?? "user",
    };
  },
});

export const updateTheme = mutation({
  args: {
    token: v.string(),
    theme: v.union(
      v.literal("light"),
      v.literal("dark"),
      v.literal("vintage"),
      v.literal("sage")
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    await ctx.db.patch(user._id, { theme: args.theme });
  },
});