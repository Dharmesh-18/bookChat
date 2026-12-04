import { mutation, internalMutation } from "../_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser } from "../auth/sessionHelper";

// Start a new chat or resume latest chat for (user + book + persona)
export const startOrResumeChat = mutation({
  args: {
    token: v.string(),
    bookId: v.id("books"),
    personaId: v.string(),
    forceNew: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const book = await ctx.db.get(args.bookId);
    if (!book) throw new ConvexError("Book not found.");
    if (book.status !== "ready") {
      throw new ConvexError("Book is still processing. Please wait until it is ready.");
    }

    if (!args.forceNew) {
      const existing = await ctx.db
        .query("chats")
        .withIndex("by_user_book", (q) =>
          q.eq("userId", user._id).eq("bookId", args.bookId)
        )
        .order("desc")
        .collect();

      const matching = existing.find((c) => c.personaId === args.personaId);
      if (matching) return matching._id;
    }

    const persona =
      book.personas.find((p) => p.id === args.personaId) || book.personas[0];

    const chatId = await ctx.db.insert("chats", {
      userId: user._id,
      bookId: args.bookId,
      personaId: persona.id,
      title: `Chat with ${persona.name}`,
      lastMessageAt: Date.now(),
    });

    await ctx.db.insert("messages", {
      chatId,
      role: "assistant",
      content:
        persona.id === "default"
          ? `Welcome to "${book.title}". Ask me anything—I will answer strictly from the pages of this book with exact citations.`
          : `Greetings. I am ${persona.name}. Ask me anything from "${book.title}", and I shall answer grounded in its teachings.`,
    });

    return chatId;
  },
});

export const insertUserMessage = internalMutation({
  args: {
    chatId: v.id("chats"),
    content: v.string(),
    updateTitle: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("messages", {
      chatId: args.chatId,
      role: "user",
      content: args.content,
    });

    const patchData: { lastMessageAt: number; title?: string } = {
      lastMessageAt: Date.now(),
    };
    if (args.updateTitle) {
      patchData.title = args.updateTitle;
    }
    await ctx.db.patch(args.chatId, patchData);
  },
});

export const insertAssistantMessage = internalMutation({
  args: {
    chatId: v.id("chats"),
    content: v.string(),
    citations: v.array(
      v.object({
        pageNumber: v.optional(v.number()),
        snippet: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("messages", {
      chatId: args.chatId,
      role: "assistant",
      content: args.content,
      citations: args.citations,
    });

    await ctx.db.patch(args.chatId, { lastMessageAt: Date.now() });
  },
});

export const createStreamingAssistantMessage = internalMutation({
  args: {
    chatId: v.id("chats"),
    citations: v.array(
      v.object({
        pageNumber: v.optional(v.number()),
        snippet: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const messageId = await ctx.db.insert("messages", {
      chatId: args.chatId,
      role: "assistant",
      content: "",
      citations: args.citations,
      isStreaming: true,
    });
    await ctx.db.patch(args.chatId, { lastMessageAt: Date.now() });
    return messageId;
  },
});

export const updateStreamingAssistantMessage = internalMutation({
  args: {
    messageId: v.id("messages"),
    content: v.string(),
    isStreaming: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.messageId, {
      content: args.content,
      isStreaming: args.isStreaming,
    });
  },
});