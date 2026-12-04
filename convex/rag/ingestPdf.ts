"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { extractText, getDocumentProxy } from "unpdf";
import { chunkBookPages, type PageText } from "./chunker";
import { generateEmbeddings } from "./cohere";

const DB_INSERT_BATCH_SIZE = 50;

export const processBookPdf = internalAction({
  args: {
    bookId: v.id("books"),
    fileStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    try {
      // 1. Download & Extract PDF Pages
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "processing",
        processingStage: "Extracting PDF pages...",
      });

      const blob = await ctx.storage.get(args.fileStorageId);
      if (!blob) {
        throw new Error("Uploaded PDF file could not be found in storage.");
      }

      const arrayBuffer = await blob.arrayBuffer();
      const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
      const { totalPages, text } = await extractText(pdf, {
        mergePages: false,
      });

      const pages: PageText[] = text.map((pageText, index) => ({
        pageNumber: index + 1,
        text: pageText,
      }));

      if (pages.length === 0 || text.join("").trim().length === 0) {
        throw new Error(
          "No readable text found. Scanned image-only PDFs are not supported yet.",
        );
      }

      // 2. Semantic Recursive Chunking
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "processing",
        processingStage: `Chunking ${totalPages} pages...`,
      });

      const chunks = chunkBookPages(pages);

      // 3. Generate 1024-dim Cohere Embeddings
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "processing",
        processingStage: `Generating AI embeddings for ${chunks.length} chunks...`,
      });

      const embeddings = await generateEmbeddings(
        chunks.map((c) => c.content),
        "search_document",
        async (stageText) => {
          await ctx.runMutation(internal.books.mutations.updateBookStatus, {
            bookId: args.bookId,
            status: "processing",
            processingStage: stageText,
          });
        },
      );

      // 4. Store Chunks + Embeddings into Convex Vector DB
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "processing",
        processingStage: "Indexing vectors in database...",
      });

      const enrichedChunks = chunks.map((chunk, idx) => ({
        content: chunk.content,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        embedding: embeddings[idx],
      }));

      for (let i = 0; i < enrichedChunks.length; i += DB_INSERT_BATCH_SIZE) {
        const batch = enrichedChunks.slice(i, i + DB_INSERT_BATCH_SIZE);
        await ctx.runMutation(internal.rag.mutations.insertBookChunks, {
          bookId: args.bookId,
          chunks: batch,
        });
      }

      // 5. Mark Book Ready!
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "ready",
        processingStage: "Completed",
        totalPages,
        totalChunks: chunks.length,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to process PDF.";
      await ctx.runMutation(internal.books.mutations.updateBookStatus, {
        bookId: args.bookId,
        status: "failed",
        errorMessage: message,
      });
    }
  },
});
