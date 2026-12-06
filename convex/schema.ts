import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const personaValidator = v.object({
  id: v.string(),
  name: v.string(),
  role: v.string(),
  systemPrompt: v.string(),
  avatarEmoji: v.string(),
});

export default defineSchema({
  // 1. Users Table (Supports Google OAuth + Future Email/Password)
  users: defineTable({
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    authProvider: v.string(), // "google"
    providerAccountId: v.string(),
    tier: v.union(v.literal("free"), v.literal("pro")),
    role: v.optional(v.union(v.literal("user"), v.literal("admin"))),
    theme: v.optional(
      v.union(
        v.literal("light"),
        v.literal("dark"),
        v.literal("vintage"),
        v.literal("sage"),
      ),
    ),
    createdAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_provider_account", ["authProvider", "providerAccountId"]),

  // 2. Books Table (Global Curated + User Uploaded PDFs)
  books: defineTable({
    title: v.string(),
    author: v.string(),
    description: v.optional(v.string()),
    coverEmoji: v.optional(v.string()),
    coverImageId: v.optional(v.id("_storage")),
    fileStorageId: v.optional(v.id("_storage")),
    isGlobal: v.boolean(),
    ownerId: v.optional(v.id("users")),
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
    personas: v.array(personaValidator),
  })
    .index("by_global", ["isGlobal"])
    .index("by_owner", ["ownerId"]),

  // 3. Book Chunks & Vectors (RAG Knowledge Base)
  bookChunks: defineTable({
    bookId: v.id("books"),
    content: v.string(),
    pageNumber: v.optional(v.number()),
    chunkIndex: v.number(),
    embedding: v.array(v.float64()), // 1024 dims for Cohere embed-multilingual-v3.0
  })
    .index("by_book", ["bookId"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 1024,
      filterFields: ["bookId"],
    }),

  // 4. Chat Sessions (User + Book + Selected Character Persona)
  chats: defineTable({
    userId: v.id("users"),
    bookId: v.id("books"),
    personaId: v.string(),
    title: v.string(),
    lastMessageAt: v.number(),
  })
    .index("by_book", ["bookId"])
    .index("by_user_book", ["userId", "bookId"])
    .index("by_user_recent", ["userId", "lastMessageAt"]),

  // 5. Chat Messages & Citations
  messages: defineTable({
    chatId: v.id("chats"),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    citations: v.optional(
      v.array(
        v.object({
          pageNumber: v.optional(v.number()),
          snippet: v.string(),
        }),
      ),
    ),
    isStreaming: v.optional(v.boolean()),
  }).index("by_chat", ["chatId"]),
});
