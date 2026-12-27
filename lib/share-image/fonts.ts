import { readFile } from "node:fs/promises";
import { join } from "node:path";

export type ImageFont = {
  name: "Noto Sans Hebrew" | "Geist";
  data: Buffer;
  weight: 400 | 700;
};

// The fonts never change within a deployment, so each instance
// reads them from disk once. A failed read is not remembered.
let fontsPromise: Promise<ImageFont[]> | null = null;

export function loadShareImageFonts(): Promise<ImageFont[]> {
  fontsPromise ??= readFonts().catch((error: unknown) => {
    fontsPromise = null;
    throw error;
  });
  return fontsPromise;
}

async function readFonts(): Promise<ImageFont[]> {
  const read = (file: string) =>
    readFile(join(process.cwd(), "public/fonts", file));
  const [regular, bold, geist] = await Promise.all([
    read("NotoSansHebrew-Regular.ttf"),
    read("NotoSansHebrew-Bold.ttf"),
    read("Geist-Regular.ttf"),
  ]);
  return [
    { name: "Noto Sans Hebrew", data: regular, weight: 400 },
    { name: "Noto Sans Hebrew", data: bold, weight: 700 },
    { name: "Geist", data: geist, weight: 400 },
    { name: "Geist", data: geist, weight: 700 },
  ];
}
