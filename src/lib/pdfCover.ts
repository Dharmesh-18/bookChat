import { getDocumentProxy } from "unpdf";

export async function generatePdfCoverImage(
  pdfFile: File,
  maxWidth = 420
): Promise<File | null> {
  try {
    const buffer = await pdfFile.arrayBuffer();
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const page = await pdf.getPage(1);

    const baseViewport = page.getViewport({ scale: 1 });
    const scale = maxWidth / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // White background so transparent PDFs don't turn black in JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
    } as Parameters<typeof page.render>[0]).promise;

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.82)
    );

    if (!blob) return null;

    const baseName = pdfFile.name.replace(/\.pdf$/i, "") || "cover";
    return new File([blob], `${baseName}-cover.jpg`, { type: "image/jpeg" });
  } catch {
    return null;
  }
}