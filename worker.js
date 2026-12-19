import { Buffer } from "node:buffer";
import { movieBytes, movieRange, clipMovie } from "./demoRange.js";
import { cloudMeter } from "./cloudMeter.js";
import { answer } from "./guide.js";
import { fishClient, pcmClip } from "./fish.js";

const origin = "https://heydhafra.com";
const routes = new Set(["/api/guide", "/api/voice", "/api/transcribe"]);
function reply(value, status = 200, cookie) {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (cookie) headers["Set-Cookie"] = cookie + "; Secure";
  return Response.json(value,{status,headers});
}
function flags(env) {
  return {
    guideEnabled: !!env.HEYDHAFRA_ANTHROPIC_API_KEY && Number(env.AI_CENTS) > 0,
    voiceEnabled: !!env.HEYDHAFRA_FISH_API_KEY && Number(env.VOICE_CENTS) > 0,
  };
}
async function boundedBody(request) {
  if (!request.body) throw Error("invalid");
  const reader = request.body.getReader();
  const parts = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 1800000) {
      await reader.cancel();
      throw Error("large");
    }
    parts.push(value);
  }
  const data = JSON.parse(Buffer.concat(parts).toString("utf8"));
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error("invalid");
  return data;
}
function speechClip(audio, format) {
  if (format !== "pcm16" || typeof audio !== "string" || audio.length > 1024000)
    throw Error("invalid");
  return pcmClip(Buffer.from(audio,"base64"));
}
export class Budget {
  constructor(ctx, env) {
    this.meter = cloudMeter(ctx.storage.sql);
    this.active = new Map();
    this.env = env;
  }
  async fetch(request) {
    const {env, meter, active} = this;
    const path = new URL(request.url).pathname;
    const session = meter.session(request.headers.get("cookie"));
    const enabled = flags(env);
    if (path === "/api/availability") return reply(enabled,200,session.cookie);
    if (session.cookie) return reply({error:"session_renewed"},401,session.cookie);
    const guide = path === "/api/guide";
    if (!(guide ? enabled.guideEnabled : enabled.voiceEnabled))
      return reply({error:"provider_disabled"},503);
    const id = session.id, ip = request.headers.get("X-HeyDhafra-Client");
    if (!ip || active.has(id) || active.size >= 3 ||
        [...active.values()].filter(v=>v===ip).length >= 2)
      return reply({error:"limit"},429);
    active.set(id,ip);
    try {
      const data = await boundedBody(request);
      if (guide) {
        const result = await answer(data,{id,ip},{
          key:env.HEYDHAFRA_ANTHROPIC_API_KEY, meter, dailyCents: Math.min(500,Number(env.AI_CENTS)),
        });
        return reply(result);
      }
      const voice = fishClient(env.HEYDHAFRA_FISH_API_KEY,speechClip);
      const reserve = units => meter.reserve("fish-usd",units,Math.min(200,Number(env.VOICE_CENTS))*100000,{id,ip});
      const signal = AbortSignal.timeout(22000);
      if (path === "/api/transcribe") return reply(await voice.transcribe(data,signal,reserve));
      const {bytes} = await voice.synthesize(data,signal,reserve);
      return new Response(bytes,{headers:{"Content-Type":"audio/mpeg","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
    } catch (err) {
      if (err.message === "budget") return reply({error:"usage_limit"},429);
      if (err.message === "large") return reply({error:"too_large"},413);
      if (err.message === "invalid" || err instanceof SyntaxError) return reply({error:"invalid_request"},400);
      return reply({error:"provider_unavailable"},502);
    } finally { active.delete(id); }
  }
}

export default {
  async fetch(request,env,ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (url.hostname === "www.heydhafra.com" || (url.origin === origin && path === "/app"))
      return Response.redirect(origin + (path === "/app" ? "/app/" : path) + url.search,308);
    if (url.origin !== origin) return new Response(null,{status:404});
    if (path.startsWith("/api/")) {
      const check = path === "/api/availability";
      if (!check && !routes.has(path)) return reply({},404);
      if (request.method !== (check ? "GET" : "POST")) return reply({},405);
      if (!check && (request.headers.get("Origin") !== origin ||
          request.headers.get("Content-Type") !== "application/json"))
        return reply({},403);
      if (Number(request.headers.get("Content-Length")) > 1800000) return reply({},413);
      const ip = request.headers.get("CF-Connecting-IP");
      if (!ip) return reply({},403);
      const headers = new Headers({"X-HeyDhafra-Client":ip, "Cookie":request.headers.get("cookie")||""});
      const stub = env.BUDGET.get(env.BUDGET.idFromName("global"));
      return stub.fetch(url.toString(),{method:request.method,headers,body:request.body});
    }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null,{status:405});
    const result = await env.ASSETS.fetch(path === "/app/" ? new Request(origin+"/",request) : request);
    const response = new Response(result.body,result);
    const h = response.headers;
    h.set("Content-Security-Policy","default-src 'self'; script-src 'self' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src https://challenges.cloudflare.com; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'");
    h.set("X-Content-Type-Options","nosniff");
    h.set("Referrer-Policy","no-referrer");
    h.set("Permissions-Policy","microphone=(self), geolocation=(), camera=()");
    h.set("Strict-Transport-Security","max-age=86400");
    if (path === "/" || path === "/app/") h.set("Cache-Control","no-cache");
    if (path === "/demo/HeyDhafra.mp4" && result.status === 200) {
      const size = Number(h.get("Content-Length")) || movieBytes;
      if (!Number.isSafeInteger(size) || size <= 0) return response;
      h.set("Accept-Ranges", "bytes");
      const validator = request.headers.get("If-Range");
      if (!response.body || (validator && validator !== h.get("ETag"))) return response;
      const range = movieRange(request.headers.get("Range"), size);
      if (range === false) {
        ctx.waitUntil(response.body.cancel());
        return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
      }
      if (range) {
        const { start, end } = range;
        h.set("Content-Range", `bytes ${start}-${end}/${size}`);
        h.set("Cache-Control", "private, no-store");
        h.delete("Content-Length");
        const stream = new FixedLengthStream(end - start + 1);
        // A viewer can cancel a seek before the last byte arrives.
        ctx.waitUntil(clipMovie(response.body, range).pipeTo(stream.writable).catch(() => {}));
        return new Response(stream.readable, { status: 206, headers: h });
      }
    }
    return response;
  }
};
