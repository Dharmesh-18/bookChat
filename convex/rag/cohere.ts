"use node";

const COHERE_API_URL = "https://api.cohere.com/v2/embed";
const EMBED_MODEL = "embed-multilingual-v3.0";
const BATCH_SIZE = 45;         // ~9,000-11,000 tokens per batch (safe for 100k TPM trial limit)
const BATCH_DELAY_MS = 1500;   // Pace requests smoothly across the minute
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
  onProgress?: (statusText: string) => Promise<void>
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

    if (onProgress && totalBatches > 1) {
      await onProgress(`Embedding batch ${batchNum} of ${totalBatches}...`);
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
        break;
      }

      // Handle 429 Rate Limit gracefully with backoff retry
      if (response.status === 429 && attempt < MAX_RETRIES) {
        attempt += 1;
        const waitSeconds = attempt * 15; // 15s, 30s, 45s, 60s
        if (onProgress) {
          await onProgress(
            `Cohere rate limit pause — resuming batch ${batchNum}/${totalBatches} in ${waitSeconds}s...`
          );
        }
        await sleep(waitSeconds * 1000);
        continue;
      }

      const errorBody = await response.text();
      throw new Error(`Cohere Embed API failed (${response.status}): ${errorBody}`);
    }

    // Pace between batches if there are more remaining
    if (i + BATCH_SIZE < texts.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  return allEmbeddings;
}

export async function generateChatReply(
  messages: CohereChatMessage[]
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
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Cohere Chat API failed (${response.status}): ${errorBody}`);
  }

  const data = (await response.json()) as {
    message?: { content?: Array<{ type: string; text?: string }> };
  };

  return (
    data.message?.content
      ?.filter((c) => c.type === "text" && c.text)
      .map((c) => c.text)
      .join("\n")
      .trim() || "I could not generate a response from the book excerpts."
  );
}