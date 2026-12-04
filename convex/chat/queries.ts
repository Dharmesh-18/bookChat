import { query, internalQuery } from "../_generated/server";
import { v } from "convex/values";
import { requireUser } from "../auth/sessionHelper";

// Hydrate matched chunk IDs returned by ctx.vectorSearch
export const getChunksByIds = internalQuery({
  args: { chunkIds: v.array(v.id("bookChunks")) },
  handler: async (ctx, args) => {
    const results = [];
    for (const id of args.chunkIds) {
      const doc = await ctx.db.get(id);
      if (doc) results.push(doc);
    }
    return results;
  },
});

// Load chat session, book, persona & recent history for askBook action
export const getChatContextInternal = internalQuery({
  args: { chatId: v.id("chats") },
  handler: async (ctx, args) => {
    const chat = await ctx.db.get(args.chatId);
    if (!chat) return null;

    const book = await ctx.db.get(chat.bookId);
    if (!book) return null;

    const recentMessages = await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", args.chatId))
      .order("desc")
      .take(8);

    return {
      chat,
      book,
      history: recentMessages.reverse(),
    };
  },
});

// Reactive query for ChatRoomPage
export const getChatWithMessages = query({
  args: {
    token: v.optional(v.string()),
    chatId: v.id("chats"),
  },
  handler: async (ctx, args) => {
    if (!args.token) return null;
    const user = await requireUser(ctx, args.token);

    const chat = await ctx.db.get(args.chatId);
    if (!chat || chat.userId !== user._id) return null;

    const book = await ctx.db.get(chat.bookId);
    if (!book) return null;

    const bookChats = await ctx.db
      .query("chats")
      .withIndex("by_user_book", (q) =>
        q.eq("userId", user._id).eq("bookId", chat.bookId)
      )
      .order("desc")
      .collect();

    const chatMessages = await ctx.db
      .query("messages")
      .withIndex("by_chat", (q) => q.eq("chatId", args.chatId))
      .collect();

    return { chat, book, bookChats, messages: chatMessages };
  },
});

// Reactive query for MyChatsPage
export const getMyChats = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.token) return [];
    const user = await requireUser(ctx, args.token);

    const userChats = await ctx.db
      .query("chats")
      .withIndex("by_user_recent", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(30);

    const enriched = [];
    for (const c of userChats) {
      const book = await ctx.db.get(c.bookId);
      if (!book) continue;
      const persona =
        book.personas.find((p) => p.id === c.personaId) || book.personas[0];
      enriched.push({
        ...c,
        bookTitle: book.title,
        personaName: persona?.name || "The Book",
        personaEmoji: persona?.avatarEmoji || "📖",
      });
    }
    return enriched;
  },
});