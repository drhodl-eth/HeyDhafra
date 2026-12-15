import { Buffer } from "node:buffer";
// Units are tenths of a microdollar. Reserve the regular rate even during promotions.
export function synthesisUnits(text) {
  return Buffer.byteLength(text, "utf8") * 500;
}

export function pcmClip(pcm) {
  if (!pcm.length || pcm.length > 768000 || pcm.length % 2) throw Error("invalid");
  const header = Buffer.alloc(44);
  header.write("RIFF");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(16000, 24);
  header.writeUInt32LE(32000, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return {
    wav: Buffer.concat([header, pcm]),
    units: Math.ceil(pcm.length / 32000) * 1000,
  };
}

const voices = {
  en: "933563129e564b19a115bedd57b7406a",
  ar: "706f61d83985440499ce9c51501153a3",
};

const language = (ar) => (ar ? "ar" : "en");

export function fishClient(key, speechClip) {
  async function fish(route, model, body, signal) {
    const headers = new Headers({ model });
    headers.set("Authorization", "Bearer " + key);
    if (typeof body === "string") headers.set("Content-Type", "application/json");
    return fetch("https://api.fish.audio/v1/" + route, {
      method: "POST",
      headers,
      body,
      signal,
    });
  }

  async function synthesize({ text, ar }, signal, reserveVoice) {
    if (typeof text !== "string" || !text.trim() || text.length > 850)
      throw Error("invalid");
    const lang = language(ar);
    const spoken = text.replace(/(\d+)\s*g\b/g, ar ? "$1 غرام" : "$1 grams");
    const body = JSON.stringify({
      text: spoken,
      language: lang,
      reference_id: voices[lang],
      format: "mp3",
      sample_rate: 44100,
      mp3_bitrate: 64,
      latency: "balanced",
      normalize: true,
      chunk_length: 120,
    });
    for (const model of ["drama-3", "s2.1-pro-free"]) {
      reserveVoice(synthesisUnits(spoken));
      const response = await fish("tts", model, body, signal);
      if (response.ok && response.body) {
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length > 500) return { bytes, model };
      } else {
        await response.body?.cancel();
        console.error("Fish synthesis", model, response.status);
      }
    }
    throw Error("voice");
  }

  async function transcribe({ audio, ar, format }, signal, reserveVoice) {
    const { wav, units } = await speechClip(audio, format, signal);
    const form = new FormData();
    form.append("audio", new Blob([wav], { type: "audio/wav" }), "speech.wav");
    form.append("language", language(ar));
    form.append("ignore_timestamps", "true");
    reserveVoice(units);
    const response = await fish("asr", "transcribe-1", form, signal);
    if (!response.ok) {
      console.error("Fish transcription", response.status);
      throw Error("transcription");
    }
    const result = await response.json();
    return { text: result.text.trim().slice(0, 800) };
  }
  return { synthesize, transcribe };
}
