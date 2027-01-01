import sharp from "sharp";
import fs from "node:fs";
import { arenas, art, captures } from "../lib/arenas.ts";
for (const src of [...arenas.map(art), ...captures.map((c) => c.src)]) {
  const file = "public" + src;
  fs.mkdirSync("public/thumbs" + src.slice(0, src.lastIndexOf("/")), {
    recursive: true,
  });
  await sharp(file)
    .resize({ width: 360, withoutEnlargement: true })
    .webp({ quality: 74 })
    .toFile("public/thumbs" + src.replace(".webp", "-sm.webp"));
  await sharp(file)
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 74 })
    .toFile("public/thumbs" + src);
}
