import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { cloudMeter } from "./cloudMeter.js";

test("Cloud ledger persists across restarts and respects session, IP, global, time and provider limits", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const sql = {
    exec(query,...args) {
      const rows = db.prepare(query).all(...args);
      return {one:()=>rows[0],toArray:()=>rows};
    }
  };
  let now = Date.parse("2026-12-15T19:55:00Z");
  const init = () => cloudMeter(sql,()=>now);
  let meter = init();
  const buy = (id,ip,provider="fish-usd",amount=25) => meter.reserve(provider,amount,100,{id,ip});
  const cookie = meter.session().cookie.split(";")[0];
  buy("a","ip");
  meter = init();
  assert.ok(meter.session(cookie).id);
  assert.throws(()=>buy("a","ip"),/budget/);
  buy("b","ip");
  assert.throws(()=>buy("c","ip"),/budget/);
  buy("c","two");
  buy("d","two");
  assert.throws(()=>buy("e","three"),/budget/);
  const reservation = buy("a","ip","anthropic");
  reservation({input_tokens:5, output_tokens:1});
  reservation({input_tokens:0, output_tokens:0});
  assert.throws(()=>buy("a","ip","anthropic",16),/budget/);
  buy("a","ip","anthropic",15);
  now += 300000;
  buy("a","ip");
  for (let i=0;i<11;i++) buy("a","ip","anthropic",1);
  assert.throws(()=>buy("a","two","anthropic",1),/budget/);
  for(let i=0;i<12;i++) buy("b","ip","anthropic",1);
  assert.throws(()=>buy("c","ip","anthropic",1),/budget/);
  for(let i=0;i<6;i++) buy("d","two","anthropic",1);
  assert.throws(()=>buy("e","three","anthropic",1),/budget/);
  now += 60001;
  buy("e","three","anthropic",1);
});

test("Usage rows keep hashed identifiers and no visitor content", t => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  const meter = cloudMeter({
    exec(query, ...args) {
      const rows = db.prepare(query).all(...args);
      return {one:()=>rows[0], toArray:()=>rows};
    },
  });
  const id = "synthetic-session", ip = "192.0.2.12";
  meter.reserve("anthropic", 1, 100, {id, ip, text:"synthetic-message"});
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all();
  assert.deepEqual(tables.map(row => row.name), ["recent","signing","totals"]);
  const recent = db.prepare("SELECT * FROM recent").get();
  const totals = db.prepare("SELECT * FROM totals").all();
  assert.deepEqual(Object.keys(recent).sort(), ["ms","network","session"]);
  assert.deepEqual(Object.keys(totals[0]).sort(), ["day","provider","scope","spent"]);
  assert.equal(totals.length,3);
  for (const value of [id,ip,"synthetic-message"]) {
    assert.ok(!JSON.stringify([recent,totals]).includes(value));
  }
});
