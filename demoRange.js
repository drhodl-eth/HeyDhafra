// The static asset binding can omit Content-Length for a streamed response.
// Checked against the published MP4 in demoRange.test.js.
export const movieBytes = 19_906_855;

// Media players request a single byte range for probing or seeking.
// Ignore unsupported multi-range requests. Return false if no bytes overlap.
export function movieRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header || "");
  if (!match || (!match[1] && !match[2])) return null;
  const suffix = !match[1];
  const start = suffix ? Math.max(0, size - Number(match[2])) : Number(match[1]);
  const end = suffix || !match[2] ? size - 1 : Math.min(size - 1, Number(match[2]));
  return start <= end ? { start, end } : false;
}

// The asset binding can return the whole file for a partial request.
// Forward only the requested bytes, then disconnect from the source.
export function clipMovie(body, { start, end }) {
  let position = 0;
  return body.pipeThrough(new TransformStream({
    transform(chunk, controller) {
      const from = Math.max(0, start - position);
      const to = Math.min(chunk.byteLength, end - position + 1);
      if (from < to) controller.enqueue(chunk.subarray(from, to));
      position += chunk.byteLength;
      if (position > end) controller.terminate();
    },
  }));
}
