import { pcmClip, fishClient } from "./fish.js";
export { synthesisUnits } from "./fish.js";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Only an explicitly configured private file can supply the shared voice credential.
function voiceKey() {
  if (process.env.HEYDHAFRA_FISH_API_KEY)
    return process.env.HEYDHAFRA_FISH_API_KEY;
  const file = process.env.HEYDHAFRA_FISH_KEY_FILE;
  if (!file) return;
  const line = readFileSync(file, "utf8")
    .split(/\r?\n/)
    .find((line) => /^\s*FISH_AUDIO_API_KEY\s*=/.test(line));
  return line ? parseEnv(line).FISH_AUDIO_API_KEY : undefined;
}
const key = voiceKey();
export const voiceConfigured = Boolean(key);

const formats = new Map([
  ["webm", "matroska"],
  ["ogg", "ogg"],
  ["mp4", "mov"],
  ["mp3", "mp3"],
]);
export async function speechClip(audio, format, signal) {
  const demuxer = formats.get(format);
  if (
    !demuxer ||
    typeof audio !== "string" ||
    !audio.length ||
    audio.length > 1550000
  )
    throw Error("invalid");
  // Bound the actual clip sent to the provider, independently of client duration metadata.
  const pcm = await new Promise((resolve, reject) => {
    const child = execFile(
      "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-protocol_whitelist",
        "pipe",
        "-f",
        demuxer,
        "-i",
        "pipe:0",
        "-map",
        "0:a:0",
        "-t",
        "24",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-f",
        "s16le",
        "pipe:1",
      ],
      {
        encoding: "buffer",
        timeout: 5000,
        signal,
        maxBuffer: 800000,
        env: { PATH: process.env.PATH },
      },
      (error, data) => {
        if (error || !data.length || data.length > 768000)
          reject(Error("invalid"));
        else resolve(data);
      },
    );
    child.stdin.on("error", () => reject(Error("invalid")));
    child.stdin.end(Buffer.from(audio, "base64"));
  });
  return pcmClip(pcm);
}
export const { synthesize, transcribe } = fishClient(key, speechClip);
