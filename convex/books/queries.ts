import { query } from "../_generated/server";
import { v } from "convex/values";
import { requireUser } from "../auth/sessionHelper";

export const getMyBooks = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return [];
    const user = await requireUser(ctx, args.token);

    const books = await ctx.db
      .query("books")
      .withIndex("by_owner", (q) => q.eq("ownerId", user._id))
      .order("desc")
      .collect();

    return await Promise.all(
      books.map(async (b) => ({
        ...b,
        coverImageUrl: b.coverImageId
          ? await ctx.storage.getUrl(b.coverImageId)
          : null,
      }))
    );
  },
});

export const getBookById = query({
  args: {
    token: v.optional(v.string()),
    bookId: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.token) return null;
    const user = await requireUser(ctx, args.token);

    const normalizedId = ctx.db.normalizeId("books", args.bookId);
    if (!normalizedId) return null;

    const book = await ctx.db.get(normalizedId);
    if (!book) return null;

    if (!book.isGlobal && book.ownerId !== user._id) return null;

    const coverImageUrl = book.coverImageId
      ? await ctx.storage.getUrl(book.coverImageId)
      : null;

    const recentChats = await ctx.db
      .query("chats")
      .withIndex("by_user_book", (q) =>
        q.eq("userId", user._id).eq("bookId", book._id)
      )
      .order("desc")
      .take(5);

    return {
      book: { ...book, coverImageUrl },
      recentChats,
    };
  },
});

export const getGlobalBooks = query({
  args: {},
  handler: async (ctx) => {
    const books = await ctx.db
      .query("books")
      .withIndex("by_global", (q) => q.eq("isGlobal", true))
      .order("desc")
      .collect();

    return await Promise.all(
      books.map(async (b) => ({
        ...b,
        coverImageUrl: b.coverImageId
          ? await ctx.storage.getUrl(b.coverImageId)
          : null,
      }))
    );
  },
});