"use node";

import { action } from "../_generated/server";
import { internal } from "../_generated/api";
import { v, ConvexError } from "convex/values";
import {
  generateEmbeddings,
  generateChatReply,
  type CohereChatMessage,
} from "./cohere";

export const sendMessage = action({
  args: {
    token: v.string(),
    chatId: v.id("chats"),
    question: v.string(),
  },
  handler: async (ctx, args) => {
    const cleanQuestion = args.question.trim();
    if (!cleanQuestion) {
      throw new ConvexError("Question cannot be empty.");
    }

    // 1. Load chat, book, persona & recent history
    const chatContext = await ctx.runQuery(
      internal.chat.queries.getChatContextInternal,
      { chatId: args.chatId }
    );
    if (!chatContext) {
      throw new ConvexError("Conversation not found.");
    }

    const { chat, book, history } = chatContext;
    const persona =
      book.personas.find((p) => p.id === chat.personaId) || book.personas[0];

    const isFirstUserTurn = !history.some((m) => m.role === "user");
    await ctx.runMutation(internal.chat.mutations.insertUserMessage, {
      chatId: args.chatId,
      content: cleanQuestion,
      updateTitle: isFirstUserTurn ? cleanQuestion.slice(0, 60) : undefined,
    });

    // 2. Embed user question using "search_query" mode
    const [queryVector] = await generateEmbeddings(
      [cleanQuestion],
      "search_query"
    );

    // 3. Vector Similarity Search scoped to this bookId
    const vectorHits = await ctx.vectorSearch("bookChunks", "by_embedding", {
      vector: queryVector,
      limit: 5,
      filter: (q) => q.eq("bookId", book._id),
    });

    // 4. Hydrate matched chunk contents & page numbers
    const matchedChunks = await ctx.runQuery(
      internal.chat.queries.getChunksByIds,
      { chunkIds: vectorHits.map((h) => h._id) }
    );

    // 5. Assemble Grounded Persona System Prompt + Excerpts
    const excerptsBlock =
      matchedChunks.length > 0
        ? matchedChunks
            .map(
              (chunk, idx) =>
                `[Excerpt ${idx + 1} | Page ${chunk.pageNumber ?? "?"}]:\n${chunk.content}`
            )
            .join("\n\n---\n\n")
        : "No relevant passages were found in the book.";

    const systemPrompt = `${persona.systemPrompt}

CRITICAL GROUNDING RULES:
1. Stay authentically in character as "${persona.name}" (${persona.role}) discussing the book "${book.title}".
2. Answer ONLY using facts, ideas, and teachings present in the [Book Excerpts] below.
3. Do NOT fabricate quotes or bring in outside facts not supported by the excerpts.
4. If the excerpts do not contain enough information to answer the question, honestly say so in character and suggest what topics the book covers.
5. Cite page numbers naturally inline like [Page 12] when referencing specific passages.

[Book Excerpts]:
${excerptsBlock}`;

    const llmMessages: CohereChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...history.slice(-6).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: cleanQuestion },
    ];

    // 6. Generate Grounded AI Reply
    const aiReply = await generateChatReply(llmMessages);

    // 7. Save AI Response + Citations matching schema.ts
    const citations = matchedChunks.map((chunk) => ({
      pageNumber: chunk.pageNumber,
      snippet: chunk.content,
    }));

    await ctx.runMutation(internal.chat.mutations.insertAssistantMessage, {
      chatId: args.chatId,
      content: aiReply,
      citations,
    });

    return { ok: true };
  },
});