// Client-side upload preparation:
// 1) Convert HEIC/HEIF (iPhone) → JPEG (otherwise unreadable in Telegram/most viewers).
// 2) Downscale large images to MAX_IMAGE_DIMENSION on the longest side.
// 3) Re-encode as JPEG at IMAGE_QUALITY for fast uploads on mobile networks.
// PDFs and other non-image types are passed through untouched.

const MAX_IMAGE_DIMENSION = 1600;
const IMAGE_QUALITY = 0.78;

export type StoredUpload = { name: string; dataUrl: string; type: string };

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error ?? new Error("file_read_failed"));
    reader.readAsDataURL(file);
  });
}

function withExtension(name: string, ext: string) {
  return name.includes(".") ? name.replace(/\.[^.]+$/, `.${ext}`) : `${name}.${ext}`;
}

function loadImageBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image_load_failed")); };
    img.src = url;
  });
}

function isHeic(file: File): boolean {
  const t = (file.type || "").toLowerCase();
  const n = (file.name || "").toLowerCase();
  return t.includes("heic") || t.includes("heif") || n.endsWith(".heic") || n.endsWith(".heif");
}

async function heicToJpegBlob(file: File): Promise<Blob> {
  // Lazy-load heic2any only when needed (it's ~500 KB).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mod: any = await import("heic2any");
  const heic2any: (opts: { blob: Blob; toType?: string; quality?: number }) => Promise<Blob | Blob[]> =
    mod.default ?? mod;
  const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.9 });
  return Array.isArray(out) ? out[0] : out;
}

export async function normalizeUploadFile(file: File): Promise<StoredUpload> {
  const fallback: StoredUpload = {
    name: file.name,
    dataUrl: await fileToDataUrl(file),
    type: file.type || "application/octet-stream",
  };

  // Non-images (PDF etc.): pass through.
  const isImageType = file.type.startsWith("image/") || isHeic(file);
  if (!isImageType) return fallback;

  try {
    let sourceBlob: Blob = file;
    let displayName = file.name;

    // iPhone HEIC → JPEG conversion before downscale.
    if (isHeic(file)) {
      try {
        sourceBlob = await heicToJpegBlob(file);
        displayName = withExtension(file.name, "jpg");
      } catch {
        // If conversion fails, we cannot display HEIC anywhere — return a
        // best-effort fallback so the user still sees their upload, but
        // log so devs know.
        console.warn("HEIC conversion failed, keeping original");
        return fallback;
      }
    }

    const img = await loadImageBlob(sourceBlob);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ...fallback, name: displayName };
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", IMAGE_QUALITY);
    });
    if (!blob) return { ...fallback, name: displayName };

    return {
      name: withExtension(displayName, "jpg"),
      dataUrl: await fileToDataUrl(blob),
      type: "image/jpeg",
    };
  } catch {
    return fallback;
  }
}
