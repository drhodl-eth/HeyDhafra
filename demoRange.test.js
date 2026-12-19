import assert from "node:assert/strict";
import { test } from "node:test";
import { stat } from "node:fs/promises";
import { movieBytes, movieRange, clipMovie } from "./demoRange.js";

test("The size used for seeking matches the submission film", async () => {
  const file = await stat(new URL("./evidence/demo.mp4", import.meta.url));
  assert.equal(movieBytes, file.size);
});

test("Movie ranges include the last byte and handle player probes and suffixes", () => {
  assert.deepEqual(movieRange("bytes=0-1", 8), { start: 0, end: 1 });
  assert.deepEqual(movieRange("bytes=2-", 8), { start: 2, end: 7 });
  assert.deepEqual(movieRange("bytes=-3", 8), { start: 5, end: 7 });
  assert.deepEqual(movieRange("bytes=3-99", 8), { start: 3, end: 7 });
  assert.equal(movieRange("bytes=8-", 8), false);
  assert.equal(movieRange("bytes=7-3", 8), false);
  assert.equal(movieRange("bytes=-0", 8), false);
  assert.equal(movieRange("bytes=0-2,4-5", 8), null);
  assert.equal(movieRange(null, 8), null);
});

test("Seeking streams only the requested bytes across chunk boundaries", async () => {
  for (const header of ["bytes=0-1", "bytes=2-6", "bytes=-4", "bytes=6-"]) {
    const bytes = Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]);
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, 3));
        controller.enqueue(bytes.slice(3, 6));
        controller.enqueue(bytes.slice(6));
        controller.close();
      },
    });
    const range = movieRange(header, bytes.length);
    const result = await new Response(clipMovie(body, range)).bytes();
    assert.deepEqual(result, bytes.slice(range.start, range.end + 1));
  }
});
