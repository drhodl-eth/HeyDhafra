// Keep the film and the captions in evidence/ as the single source for both releases.
import { copyFile, readFile, writeFile } from "node:fs/promises";

const captions = await readFile("evidence/HeyDhafra.en.srt", "utf8");
const webVtt = captions.replace(/(\d\d:\d\d:\d\d),(\d{3})/g, "$1.$2");

await copyFile("evidence/demo.mp4", "dist/demo/HeyDhafra.mp4");
await writeFile("dist/demo/English.vtt", "WEBVTT\n\n" + webVtt);
