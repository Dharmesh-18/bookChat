"use node";

import { action } from "../_generated/server";
import { internal } from "../_generated/api";
import { v, ConvexError } from "convex/values";
import {
  generateEmbeddings,
  streamChatReply,
  type CohereChatMessage,
} from "./cohere";

const STREAM_FLUSH_INTERVAL_MS = 280;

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

    // Embed question & run Vector Search
    const [queryVector] = await generateEmbeddings(
      [cleanQuestion],
      "search_query"
    );

    const vectorHits = await ctx.vectorSearch("bookChunks", "by_embedding", {
      vector: queryVector,
      limit: 5,
      filter: (q) => q.eq("bookId", book._id),
    });

    const matchedChunks = await ctx.runQuery(
      internal.chat.queries.getChunksByIds,
      { chunkIds: vectorHits.map((h) => h._id) }
    );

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

    // Create streaming placeholder message immediately
    const citations = matchedChunks.map((chunk) => ({
      pageNumber: chunk.pageNumber,
      snippet: chunk.content,
    }));

    const assistantMsgId = await ctx.runMutation(
      internal.chat.mutations.createStreamingAssistantMessage,
      { chatId: args.chatId, citations }
    );

    let lastFlushedAt = 0;

    try {
      const finalReply = await streamChatReply(llmMessages, async (partial) => {
        const now = Date.now();
        if (now - lastFlushedAt >= STREAM_FLUSH_INTERVAL_MS) {
          lastFlushedAt = now;
          await ctx.runMutation(
            internal.chat.mutations.updateStreamingAssistantMessage,
            {
              messageId: assistantMsgId,
              content: partial,
              isStreaming: true,
            }
          );
        }
      });

      // Final flush & mark streaming complete
      await ctx.runMutation(
        internal.chat.mutations.updateStreamingAssistantMessage,
        {
          messageId: assistantMsgId,
          content: finalReply,
          isStreaming: false,
        }
      );
    } catch (err) {
      await ctx.runMutation(
        internal.chat.mutations.updateStreamingAssistantMessage,
        {
          messageId: assistantMsgId,
          content:
            err instanceof Error
              ? `Sorry, I encountered an error: ${err.message}`
              : "Sorry, something went wrong while generating the response.",
          isStreaming: false,
        }
      );
    }

    return { ok: true };
  },
});