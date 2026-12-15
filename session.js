import { Buffer } from "node:buffer";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export function digest(secret, value) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function browserSession(secret, cookie = "", now = Date.now()) {
  const signed = cookie
      .split(/;\s*/)
      .find((part) => part.startsWith("hd_session="))
      ?.slice(11) || "";
  const parts = /^([\w-]{32})\.(\d{13})\.([\w-]{43})$/.exec(signed);
  const [, id, expiry, signature] = parts || [];
  if (
    parts &&
    Number(expiry) > now &&
    timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(digest(secret, id + "." + expiry)),
    )
  ) {
    return { id };
  }
  const fresh = randomBytes(24).toString("base64url");
  const payload = fresh + "." + (now + 86400000);
  return {
    id: fresh,
    cookie:
      "hd_session=" +
      payload +
      "." +
      digest(secret, payload) +
      "; Path=/api; HttpOnly; SameSite=Strict; Max-Age=86400",
  };
}

export function usagePrice(usage) {
  const input = usage?.input_tokens, output = usage?.output_tokens;
  if (![input,output].every(n => Number.isSafeInteger(n) && n >= 0) ||
      usage.cache_read_input_tokens || usage.cache_creation_input_tokens) return null;
  return input + 5 * output;
}
