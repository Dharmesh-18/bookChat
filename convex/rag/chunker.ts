export interface PageText {
  pageNumber: number;
  text: string;
}

export interface TextChunk {
  content: string;
  pageNumber: number;
  chunkIndex: number;
}

const CHUNK_SIZE = 900;     // ~150-180 words per chunk
const CHUNK_OVERLAP = 150;  // ~25 words overlap so boundary context isn't lost

function splitTextRecursively(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];

  // Try splitting by natural boundaries in priority order
  const separators = ["\n\n", "\n", ". ", "? ", "! ", " "];

  for (const sep of separators) {
    if (!text.includes(sep)) continue;

    const parts = text.split(sep);
    const merged: string[] = [];
    let current = "";

    for (const part of parts) {
      const candidate = current ? `${current}${sep}${part}` : part;
      if (candidate.length <= maxLen) {
        current = candidate;
      } else {
        if (current) merged.push(current.trim());
        current = part;
      }
    }
    if (current) merged.push(current.trim());

    // If every piece now fits, return; otherwise recurse on oversized pieces
    if (merged.length > 1) {
      return merged.flatMap((piece) =>
        piece.length > maxLen ? splitTextRecursively(piece, maxLen) : [piece]
      );
    }
  }

  // Fallback: hard slice if a single continuous string has no spaces
  const slices: string[] = [];
  for (let i = 0; i < text.length; i += maxLen) {
    slices.push(text.slice(i, i + maxLen));
  }
  return slices;
}

export function chunkBookPages(pages: PageText[]): TextChunk[] {
  const chunks: TextChunk[] = [];
  let globalIndex = 0;

  for (const page of pages) {
    const cleaned = page.text.replace(/\s+/g, " ").trim();
    if (cleaned.length < 30) continue; // Skip empty/cover-number-only pages

    const rawPieces = splitTextRecursively(cleaned, CHUNK_SIZE);

    for (let i = 0; i < rawPieces.length; i++) {
      let piece = rawPieces[i].trim();

      // Prepend tail of previous piece on the same page as overlap
      if (i > 0) {
        const prev = rawPieces[i - 1];
        const overlapText = prev.slice(-CHUNK_OVERLAP).trim();
        if (overlapText) {
          piece = `${overlapText} ${piece}`;
        }
      }

      if (piece.length >= 30) {
        chunks.push({
          content: piece,
          pageNumber: page.pageNumber,
          chunkIndex: globalIndex++,
        });
      }
    }
  }

  return chunks;
}