import { answer } from "./guide.js";
import { createMeter } from "./meter.js";
import { synthesize, transcribe, voiceConfigured } from "./voice.js";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { extname } from "node:path";

const port = Number(process.env.PORT || 4187);
const key = process.env.HEYDHAFRA_ANTHROPIC_API_KEY;
const dailyCents = Number(process.env.HEYDHAFRA_ANTHROPIC_DAILY_CENTS);
const voiceCents = Number(process.env.HEYDHAFRA_FISH_DAILY_CENTS);
const voiceCalls = Number(process.env.HEYDHAFRA_FISH_DAILY_REQUESTS);
const positive = (value) => Number.isSafeInteger(value) && value > 0;
const guideEnabled =
  Boolean(key) &&
  positive(dailyCents) &&
  dailyCents >= 5 &&
  positive(dailyCents * 100000);
const useVoiceBudget = positive(voiceCents) && positive(voiceCents * 100000);
const voiceEnabled =
  voiceConfigured &&
  (useVoiceBudget ||
    (!process.env.HEYDHAFRA_FISH_DAILY_CENTS &&
      positive(voiceCalls) &&
      voiceCalls >= 4));
const meter = guideEnabled || voiceEnabled ? createMeter() : null;
const active = new Map();
const mime = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".vtt": "text/vtt; charset=utf-8",
};
createServer(async (req, res) => {
  const send = (code, obj) =>
    res
      .writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      })
      .end(JSON.stringify(obj));
  if (!["localhost:" + port, "127.0.0.1:" + port].includes(req.headers.host))
    return send(403, {});
  const path = req.url.split("?")[0];
  if (path === "/api/availability" && req.method === "GET") {
    const session = meter?.session(req.headers.cookie);
    if (session?.cookie) res.setHeader("Set-Cookie", session.cookie);
    return send(200, { guideEnabled, voiceEnabled });
  }
  if (
    ["/api/guide", "/api/voice", "/api/transcribe"].includes(path) &&
    req.method === "POST"
  ) {
    if (
      req.headers.origin !== "http://" + req.headers.host ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403, {});
    const isGuide = path === "/api/guide";
    if (isGuide ? !guideEnabled : !voiceEnabled)
      return send(503, { error: "provider_disabled" });
    const session = meter.session(req.headers.cookie);
    if (session.cookie) {
      res.setHeader("Set-Cookie", session.cookie);
      return send(401, { error: "session_renewed" });
    }
    // Local server: never trust client-supplied forwarding headers.
    const identity = { id: session.id, ip: req.socket.remoteAddress };
    if (
      active.has(identity.id) ||
      active.size >= 3 ||
      [...active.values()].filter((ip) => ip === identity.ip).length >= 2
    )
      return send(429, { error: "limit" });
    active.set(identity.id, identity.ip);
    const reserveVoice = (units) =>
      useVoiceBudget
        ? meter.reserve("fish-usd", units, voiceCents * 100000, identity)
        : meter.reserve("fish", 1, voiceCalls, identity);
    try {
      let raw = "";
      for await (const part of req.setEncoding("utf8")) {
        raw += part;
        if (raw.length > 1800000) return send(413, {});
      }
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object" || Array.isArray(data))
        return send(400, { error: "invalid_request" });
      if (isGuide) return send(200, await answer(data, identity, { key, meter, dailyCents }));
      const controller = new AbortController();
      res.once("close", () => controller.abort());
      const signal = AbortSignal.any([
        controller.signal,
        AbortSignal.timeout(22000),
      ]);
      if (path === "/api/transcribe")
        return send(200, await transcribe(data, signal, reserveVoice));
      const { bytes, model } = await synthesize(data, signal, reserveVoice);
      res.writeHead(200, {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "X-Voice-Model": model,
      });
      return res.end(bytes);
    } catch (e) {
      if (e instanceof SyntaxError)
        return send(400, { error: "invalid_request" });
      if (e.message === "budget") return send(429, { error: "usage_limit" });
      return send(e.message === "invalid" ? 400 : 502, {
        error: "guide_unavailable",
      });
    } finally {
      active.delete(identity.id);
    }
  }
  if (path === "/demo/HeyDhafra.mp4") {
    const movie = new URL("./dist/demo/HeyDhafra.mp4", import.meta.url);
    const size = (await stat(movie).catch(() => null))?.size;
    if (!size) return send(404, {});
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start > end) {
      res.writeHead(416, { "Content-Range": "bytes */" + size }).end();
      return;
    }
    res.writeHead(range ? 206 : 200, {
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      ...(range && { "Content-Range": `bytes ${start}-${end}/${size}` }),
    });
    if (req.method === "HEAD") return res.end();
    await pipeline(createReadStream(movie, { start, end }), res).catch(() => res.destroy());
    return;
  }
  const file = ["/", "/app", "/app/"].includes(path) ? "/index.html"
    : ["/demo", "/demo/"].includes(path) ? "/demo/index.html" : path;
  if (!/^\/((?:assets|demo)\/)?[\w.-]+$/.test(file) || !mime[extname(file)])
    return send(404, {});
  try {
    const body = await readFile(new URL("./dist" + file, import.meta.url));
    res
      .writeHead(200, {
        "Content-Type": mime[extname(file)],
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy":
          "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      })
      .end(body);
  } catch {
    send(404, {});
  }
}).listen(port, "127.0.0.1", () =>
  console.log("HeyDhafra http://127.0.0.1:" + port),
);
