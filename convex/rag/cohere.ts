"use node";

const COHERE_API_URL = "https://api.cohere.com/v2/embed";
const EMBED_MODEL = "embed-multilingual-v3.0";
const BATCH_SIZE = 45;
const BATCH_DELAY_MS = 1500;
const MAX_RETRIES = 4;
const COHERE_CHAT_URL = "https://api.cohere.com/v2/chat";
const CHAT_MODEL = "command-a-03-2025";

export type CohereInputType = "search_document" | "search_query";

export interface CohereChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateEmbeddings(
  texts: string[],
  inputType: CohereInputType,
  onProgress?: (statusText: string, ratio: number) => Promise<void>
): Promise<number[][]> {
  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) {
    throw new Error("COHERE_API_KEY is not configured in Convex environment.");
  }

  if (texts.length === 0) return [];

  const allEmbeddings: number[][] = [];
  const totalBatches = Math.ceil(texts.length / BATCH_SIZE);

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const batchNum = Math.floor(i / BATCH_SIZE) + 1;

    if (onProgress) {
      await onProgress(
        totalBatches > 1
          ? `Embedding batch ${batchNum} of ${totalBatches}...`
          : "Generating AI embeddings...",
        (batchNum - 1) / totalBatches
      );
    }

    let attempt = 0;
    while (true) {
      const response = await fetch(COHERE_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: EMBED_MODEL,
          texts: batch,
          input_type: inputType,
          embedding_types: ["float"],
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          embeddings: { float: number[][] };
        };
        allEmbeddings.push(...data.embeddings.float);
        if (onProgress) {
          await onProgress(
            totalBatches > 1
              ? `Embedded batch ${batchNum} of ${totalBatches}`
              : "AI embeddings ready",
            batchNum / totalBatches
          );
        }
        break;
      }

      if (response.status === 429 && attempt < MAX_RETRIES) {
        attempt += 1;
        const waitSeconds = attempt * 15;
        if (onProgress) {
          await onProgress(
            `Rate limit pause — resuming batch ${batchNum}/${totalBatches} in ${waitSeconds}s...`,
            (batchNum - 1) / totalBatches
          );
        }
        await sleep(waitSeconds * 1000);
        continue;
      }

      const errorBody = await response.text();
      throw new Error(`Cohere Embed API failed (${response.status}): ${errorBody}`);
    }

    if (i + BATCH_SIZE < texts.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return allEmbeddings;
}

export async function streamChatReply(
  messages: CohereChatMessage[],
  onDelta: (accumulatedText: string) => Promise<void>
): Promise<string> {
  const apiKey = process.env.COHERE_API_KEY;
  if (!apiKey) {
    throw new Error("COHERE_API_KEY is not configured in Convex environment.");
  }

  const response = await fetch(COHERE_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages,
      temperature: 0.3,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    const errorBody = await response.text();
    throw new Error(`Cohere Stream API failed (${response.status}): ${errorBody}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr || jsonStr === "[DONE]") continue;

      try {
        const event = JSON.parse(jsonStr) as {
          type?: string;
          delta?: { message?: { content?: { text?: string } } };
        };
        if (event.type === "content-delta") {
          const piece = event.delta?.message?.content?.text;
          if (piece) {
            fullText += piece;
            await onDelta(fullText);
          }
        }
      } catch {
        // Ignore partial SSE JSON frames
      }
    }
  }

  return (
    fullText.trim() ||
    "I could not generate a response from the book excerpts."
  );
}