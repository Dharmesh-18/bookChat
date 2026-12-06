import { mutation, internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { v, ConvexError } from "convex/values";
import { requireUser, requireAdmin } from "../auth/sessionHelper";
import { rateLimiter } from "../rateLimits";
import { personaValidator } from "../schema";


// Admin-only: Generate upload URL without daily user upload quota
export const generateAdminUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    return await ctx.storage.generateUploadUrl();
  },
});

// Admin-only: Publish a Global Book with custom character personas
export const createGlobalBook = mutation({
  args: {
    token: v.string(),
    title: v.string(),
    author: v.string(),
    description: v.optional(v.string()),
    coverEmoji: v.optional(v.string()),
    coverImageId: v.optional(v.id("_storage")), 
    fileStorageId: v.id("_storage"),
    personas: v.array(personaValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);

    const cleanTitle = args.title.trim() || "Untitled Global Book";
    const cleanAuthor = args.author.trim() || "Unknown Author";

    // Always ensure a default "The Book" narrator persona exists
    const hasDefault = args.personas.some((p) => p.id === "default");
    const finalPersonas = hasDefault
      ? args.personas
      : [
          {
            id: "default",
            name: "The Book",
            role: "Book Narrator",
            systemPrompt: `Answer questions strictly grounded in "${cleanTitle}" by ${cleanAuthor}.`,
            avatarEmoji: "📖",
          },
          ...args.personas,
        ];

    const bookId = await ctx.db.insert("books", {
      title: cleanTitle,
      author: cleanAuthor,
      description: args.description?.trim() || undefined,
      coverEmoji: args.coverEmoji?.trim() || "📚",
      coverImageId: args.coverImageId,
      fileStorageId: args.fileStorageId,
      isGlobal: true,
      ownerId: undefined,
      status: "processing",
      processingStage: "Queued for text extraction...",
      personas: finalPersonas,
    });

    await ctx.scheduler.runAfter(0, internal.rag.ingestPdf.processBookPdf, {
      bookId,
      fileStorageId: args.fileStorageId,
    });

    return bookId;
  },
});

// Generate a temporary direct-upload URL for Convex Storage
export const generateUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);

    // Check daily upload quota before issuing URL
    const IS_DEV_UNLIMITED = true; // Set to false before production launch!

    if (!IS_DEV_UNLIMITED) {
      const limitKey =
        user.tier === "pro" ? "proUploadLimit" : "freeUploadLimit";
      const { ok } = await rateLimiter.check(ctx, limitKey, { key: user._id });
      if (!ok) {
        throw new ConvexError("Free tier limit reached: 1 PDF upload per day.");
      }
    }

    return await ctx.storage.generateUploadUrl();
  },
});

// Save book metadata in DB after binary upload succeeds
export const createBookFromUpload = mutation({
  args: {
    token: v.string(),
    title: v.string(),
    fileStorageId: v.id("_storage"),
    coverImageId: v.optional(v.id("_storage"))
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);

    // Consume 1 upload token from rate limiter
    const IS_DEV_UNLIMITED = true; // Set to false before production launch!

    if (!IS_DEV_UNLIMITED) {
      const limitKey =
        user.tier === "pro" ? "proUploadLimit" : "freeUploadLimit";
      const { ok } = await rateLimiter.check(ctx, limitKey, { key: user._id });
      if (!ok) {
        throw new ConvexError("Free tier limit reached: 1 PDF upload per day.");
      }
    }

    const cleanTitle =
      args.title.replace(/\.pdf$/i, "").trim() || "Untitled Book";

    const bookId = await ctx.db.insert("books", {
      title: cleanTitle,
      author: user.name,
      description: "Uploaded personal PDF book.",
      coverEmoji: "📘",
      coverImageId: args.coverImageId,
      fileStorageId: args.fileStorageId,
      isGlobal: false,
      ownerId: user._id,
      status: "processing",
      processingStage: "Queued for text extraction...",
      personas: [
        {
          id: "default",
          name: "The Book",
          role: "Book Narrator",
          systemPrompt: `Answer questions strictly grounded in "${cleanTitle}".`,
          avatarEmoji: "📖",
        },
      ],
    });

    //background RAG ingestion action!
    await ctx.scheduler.runAfter(0, internal.rag.ingestPdf.processBookPdf, {
      bookId,
      fileStorageId: args.fileStorageId,
    });

    return bookId;
  },
});

export const updateBookStatus = internalMutation({
  args: {
    bookId: v.id("books"),
    status: v.union(
      v.literal("processing"),
      v.literal("ready"),
      v.literal("failed"),
    ),
    processingStage: v.optional(v.string()),
    progress: v.optional(v.number()),
    errorMessage: v.optional(v.string()),
    totalPages: v.optional(v.number()),
    totalChunks: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { bookId, ...updates } = args;
    await ctx.db.patch(bookId, updates);
  },
});


// Instant Book Delete + Self-Scheduling Batched Cascade Cleanup
export const deleteBook = mutation({
  args: {
    token: v.string(),
    bookId: v.id("books"),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const book = await ctx.db.get(args.bookId);
    if (!book) throw new ConvexError("Book not found.");

    // Authorization: Global books -> Admin only; Personal books -> Owner or Admin
    if (book.isGlobal) {
      if (user.role !== "admin") {
        throw new ConvexError("FORBIDDEN: Only admins can delete global books.");
      }
    } else if (book.ownerId !== user._id && user.role !== "admin") {
      throw new ConvexError("FORBIDDEN: You do not own this book.");
    }

    // 1. Delete raw PDF from Convex Storage immediately
    if (book.fileStorageId) {
      await ctx.storage.delete(book.fileStorageId).catch(() => {});
    }
    
    if (book.coverImageId) {
      await ctx.storage.delete(book.coverImageId).catch(() => {});
    }

    // 2. Delete book row immediately so UI updates in <100ms
    await ctx.db.delete(args.bookId);

    // 3. Schedule batched background cascade cleanup for chunks, chats & messages
    await ctx.scheduler.runAfter(
      0,
      internal.books.mutations.cleanupOrphanedBookData,
      { bookId: args.bookId }
    );

    return { ok: true };
  },
});

// Self-scheduling background worker (deletes 150 docs per batch so large books never timeout)
export const cleanupOrphanedBookData = internalMutation({
  args: { bookId: v.id("books") },
  handler: async (ctx, args) => {
    const BATCH_LIMIT = 150;
    let deletedCount = 0;

    // 1. Delete bookChunks in batches
    const chunks = await ctx.db
      .query("bookChunks")
      .withIndex("by_book", (q) => q.eq("bookId", args.bookId))
      .take(BATCH_LIMIT);

    for (const chunk of chunks) {
      await ctx.db.delete(chunk._id);
      deletedCount += 1;
    }

    if (deletedCount >= BATCH_LIMIT) {
      await ctx.scheduler.runAfter(
        0,
        internal.books.mutations.cleanupOrphanedBookData,
        { bookId: args.bookId }
      );
      return;
    }

    // 2. Delete chats & their messages
    const chats = await ctx.db
      .query("chats")
      .withIndex("by_book", (q) => q.eq("bookId", args.bookId))
      .take(20);

    for (const chat of chats) {
      const remainingBudget = BATCH_LIMIT - deletedCount;
      if (remainingBudget <= 0) break;

      const msgs = await ctx.db
        .query("messages")
        .withIndex("by_chat", (q) => q.eq("chatId", chat._id))
        .take(remainingBudget);

      for (const msg of msgs) {
        await ctx.db.delete(msg._id);
        deletedCount += 1;
      }

      // If fewer messages came back than our budget, ALL messages for this chat are now gone!
      if (msgs.length < remainingBudget) {
        await ctx.db.delete(chat._id);
        deletedCount += 1;
      }
    }

    // If we hit the batch budget, schedule one more pass for any remaining chats/messages
    if (deletedCount >= BATCH_LIMIT) {
      await ctx.scheduler.runAfter(
        0,
        internal.books.mutations.cleanupOrphanedBookData,
        { bookId: args.bookId }
      );
    }
  },
});
