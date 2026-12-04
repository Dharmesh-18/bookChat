import { internalMutation } from "../_generated/server";
import { v } from "convex/values";

export const insertBookChunks = internalMutation({
  args: {
    bookId: v.id("books"),
    chunks: v.array(
      v.object({
        content: v.string(),
        pageNumber: v.number(),
        chunkIndex: v.number(),
        embedding: v.array(v.float64()),
      })
    ),
  },
  handler: async (ctx, args) => {
    for (const chunk of args.chunks) {
      await ctx.db.insert("bookChunks", {
        bookId: args.bookId,
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        embedding: chunk.embedding,
      });
    }
  },
});