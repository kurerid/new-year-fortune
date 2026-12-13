import type { Prize } from "../config/prizes";

const SIZE = 512;
const MAX_SOURCE_BYTES = 8 * 1024 * 1024;
const MAX_WEBP_BYTES = 700 * 1024;
const SAFE_STORAGE_BYTES = 4 * 1024 * 1024;
const supportedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export class PrizeImageError extends Error {}

function dataUrlBytes(dataUrl: string) {
  const base64 = dataUrl.split(",")[1] ?? "";
  return (
    Math.floor((base64.length * 3) / 4) -
    (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0)
  );
}

async function decode(file: Blob): Promise<ImageBitmap> {
  if (typeof createImageBitmap === "undefined")
    throw new PrizeImageError("Браузер не поддерживает обработку изображений.");
  return createImageBitmap(file);
}

export async function normalizePrizeImage(file: File): Promise<string> {
  if (!supportedTypes.has(file.type))
    throw new PrizeImageError("Поддерживаются PNG, JPEG, WebP и GIF.");
  if (!file.size || file.size > MAX_SOURCE_BYTES)
    throw new PrizeImageError("Файл должен быть не больше 8 МБ.");
  let source: ImageBitmap;
  try {
    source = await decode(file);
  } catch {
    throw new PrizeImageError("Не удалось прочитать изображение.");
  }
  try {
    if (!source.width || !source.height)
      throw new PrizeImageError("У изображения некорректные размеры.");
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context)
      throw new PrizeImageError(
        "Браузер не поддерживает обработку изображения.",
      );
    const scale = Math.min(SIZE / source.width, SIZE / source.height);
    const width = source.width * scale,
      height = source.height * scale;
    context.clearRect(0, 0, SIZE, SIZE);
    context.drawImage(
      source,
      (SIZE - width) / 2,
      (SIZE - height) / 2,
      width,
      height,
    );
    const encoded = canvas.toDataURL("image/webp", 0.82);
    if (
      !encoded.startsWith("data:image/webp;base64,") ||
      dataUrlBytes(encoded) > MAX_WEBP_BYTES
    )
      throw new PrizeImageError("После сжатия изображение слишком большое.");
    const verified = await decode(await (await fetch(encoded)).blob());
    try {
      if (verified.width !== SIZE || verified.height !== SIZE)
        throw new PrizeImageError("Не удалось проверить формат WebP.");
    } finally {
      verified.close();
    }
    return encoded;
  } finally {
    source.close();
  }
}

export function persistPrizeDraft(next: Prize[]): string | undefined {
  try {
    const serialized = JSON.stringify(next);
    let bytes = new Blob([serialized]).size;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key !== "nyf-prizes")
        bytes += new Blob([localStorage.getItem(key) ?? ""]).size;
    }
    if (bytes > SAFE_STORAGE_BYTES)
      return "Недостаточно места в браузере для этого изображения.";
    localStorage.setItem("nyf-prizes", serialized);
    return undefined;
  } catch {
    return "Не удалось сохранить изображение. Освободите место в данных сайта.";
  }
}
