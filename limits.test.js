import { execFileSync } from "node:child_process";
import { synthesisUnits, speechClip } from "./voice.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createMeter } from "./meter.js";
import {
  addNote,
  dubaiDay,
  extractNote,
  tripNotes,
  contextFor,
} from "./journal.js";

test("Cookie signing, restart, separate providers and three daily caps", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "heydhafra-"));
  const path = join(dir, "usage.sqlite");
  let now = Date.parse("2026-12-15T19:59:45Z");
  let db = createMeter(path, () => now);
  t.after(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const issued = db.session();
  const cookie = issued.cookie.split(";")[0];
  const one = { id: issued.id, ip: "192.0.2.1" };
  const reserve = (identity) => db.reserve("fish", 1, 8, identity);
  reserve(one);
  reserve(one);
  db.close();
  db = createMeter(path, () => now);
  assert.equal(db.session(cookie).id, one.id);
  assert.notEqual(db.session(cookie + "a").id, one.id);
  assert.throws(() => reserve({ ...one, ip: "192.0.2.99" }), /budget/);
  const two = { ...one, id: db.session().id };
  reserve(two);
  reserve(two);
  assert.throws(() => reserve({ ...one, id: db.session().id }), /budget/);
  const other = { ip: "192.0.2.2" };
  for (let i = 0; i < 4; i++) reserve({ ...other, id: db.session().id });
  assert.throws(() => reserve({ ip: "192.0.2.3", id: "third" }), /budget/);
  const hold = db.reserve("anthropic", 102100, 500000, one);
  assert.throws(() => db.reserve("anthropic", 102100, 500000, one), /budget/);
  db.settle(hold, { input_tokens: 500, output_tokens: 200 });
  db.settle(hold, { input_tokens: 0, output_tokens: 0 });
  assert.throws(() => db.reserve("anthropic", 123501, 500000, one), /budget/);
  db.reserve("anthropic", 123500, 500000, one);
  now += 16000;
  reserve(one);
  now += 86400000;
  assert.notEqual(db.session(cookie).id, one.id);
});

test("Sliding minute counts span providers, IPs and sessions", (t) => {
  let now = Date.now();
  const db = createMeter(":memory:", () => now);
  t.after(() => db.close());
  const request = (id, ip) => db.reserve("fish", 1, 1000, { id, ip });
  for (let i = 0; i < 12; i++) request("a", "ip");
  assert.throws(
    () => db.reserve("anthropic", 1, 1000, { id: "a", ip: "new" }),
    /budget/,
  );
  for (let i = 0; i < 12; i++) request("b", "ip");
  assert.throws(() => request("c", "ip"), /budget/);
  for (let i = 0; i < 6; i++) request("c", "ip2");
  assert.throws(() => request("d", "ip3"), /budget/);
  now += 60001;
  request("a", "ip");
});

test("Journal uses supported statements and preserves legacy searches without inventing visits", () => {
  const day = dubaiDay(Date.parse("2026-12-15T20:15:00Z"));
  assert.equal(day, "2026-12-16");
  const candidate = {
    summary: "You enjoyed figs in Liwa.",
    evidence: "enjoyed figs",
  };
  assert.equal(extractNote(candidate, "Where can I find figs?"), null);
  assert.equal(
    extractNote(candidate, "I enjoyed figs at the oasis"),
    candidate.summary,
  );
  const old = [
    { id: "a", time: Date.now(), messages: [{ ids: ["ghanayem"] }] },
  ];
  assert.match(tripNotes(old, "", false)[0].text, /looked up Ghanayem/);
  let notes = addNote([], day, candidate.summary, "a", "1");
  notes = addNote(notes, day, "You enjoyed figs and dates.", "a", "2");
  assert.equal(notes.length, 1);
  assert.equal(contextFor(notes)[0].note, "You enjoyed figs and dates.");
  assert.deepEqual(tripNotes([{ ...old[0], notes: [] }], "", false), []);
});

test("Fish pricing counts UTF-8 bytes and bounds decoded audio before sending", async () => {
  assert.equal(synthesisUnits("a"), 500);
  assert.equal(synthesisUnits("ليوا"), 4000);
  const audio = execFileSync("ffmpeg", [
    "-nostdin",
    "-loglevel",
    "error",
    "-f",
    "lavfi",
    "-i",
    "anullsrc=r=16000:cl=mono",
    "-t",
    "28",
    "-c:a",
    "libopus",
    "-f",
    "webm",
    "pipe:1",
  ]);
  const { wav, units } = await speechClip(audio.toString("base64"), "webm");
  assert.equal(units, 24000);
  assert.equal(wav.readUInt32LE(40), 24 * 32000);
  assert.equal(wav.length, 44 + 24 * 32000);
});
test("Fish dollar ceiling works across app, IP and session even after cookie replacement", (t) => {
  const db = createMeter(":memory:");
  t.after(() => db.close());
  const charge = (id, ip, units) =>
    db.reserve("fish-usd", units, 200 * 100000, { id, ip });
  charge("a", "one", 5000000);
  assert.throws(() => charge("a", "two", 1), /budget/);
  charge("b", "one", 5000000);
  assert.throws(() => charge("c", "one", 1), /budget/);
  charge("c", "two", 5000000);
  charge("d", "two", 5000000);
  assert.throws(() => charge("e", "three", 1), /budget/);
});
