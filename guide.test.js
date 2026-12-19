import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "./guide.js";
import { entry, inquiry } from "./catalog.js";

// Offline contract tests. Only the provider response is scripted. Live model
// behaviour is checked separately with the scenarios in the README.
function fixture(t, ...responses) {
  const requests = [];
  const ledger = [];
  const meter = {
    reserve(provider, units) {
      ledger.push({ provider, units });
      return ledger.length - 1;
    },
    settle(index, usage) {
      ledger[index].usage = usage;
    },
  };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "https://api.anthropic.com/v1/messages");
    assert.equal(ledger.length, requests.length + 1);
    const body = JSON.parse(init.body);
    assert.equal(body.tool_choice.name, "show_guide");
    const content = body.messages[0].content;
    requests.push(JSON.parse(content.find(part => part.type === "text").text));
    const input = responses.shift();
    assert.ok(input, "Unexpected extra call");
    return Response.json({
      content: [{ type: "tool_use", name: "show_guide", input }],
      usage: { input_tokens: 120, output_tokens: 40 },
    });
  });
  const history = [];
  async function turn(text, extra = {}) {
    history.push({ user: true, text });
    const result = await answer(
      { history, saved: [], ...extra },
      { id: "test", ip: "192.0.2.1" },
      { meter, dailyCents: 100 },
    );
    history.push({ user: false, text: result.text });
    return result;
  }
  return { turn, requests, ledger };
}

test("A label search returns one directory card and its official contact", async t => {
  const { turn, requests, ledger } = fixture(t, {
    decision: "match", ids: ["unknown", "ghanayem", "liwa"],
    reply: "The farm lists those figs in 25 g packs.", choices: ["More?"],
  });
  const label = "Freeze-Dried Turkey Brown Figs, 25 g";
  const result = await turn(label);
  assert.deepEqual(requests[0].conversation, [["visitor", label]]);
  assert.deepEqual(result.ids, ["ghanayem"]);
  assert.deepEqual(result.choices, []);
  const farm = entry(result.ids[0]);
  assert.match(farm.detail, /Turkey Brown figs/);
  assert.equal(farm.contact, "https://ghanayem.ae/pages/contact");
  assert.equal(ledger.length, 1);
  assert.equal(ledger[0].provider, "anthropic");
  assert.equal(ledger[0].usage.output_tokens, 40);
});

test("Clarification hides premature results and keeps the question for the next turn", async t => {
  const question = "What was inside the dates?";
  const { turn, requests } = fixture(t,
    { decision: "clarify", ids: ["liwa"], reply: question, choices: ["Nuts", "Plain"] },
    { decision: "match", ids: ["liwa"], reply: "The box and filling fit Liwa Dates Factory." },
  );
  const first = "I bought a box of dates in Liwa.";
  const second = "Nuts, in a custom leather box.";
  const clarification = await turn(first);
  assert.deepEqual(clarification.ids, []);
  assert.deepEqual(clarification.choices, ["Nuts", "Plain"]);
  const match = await turn(second);
  assert.deepEqual(requests[1].conversation, [
    ["visitor", first], ["guide", question], ["visitor", second],
  ]);
  assert.deepEqual(match.ids, ["liwa"]);
  assert.equal(entry(match.ids[0]).contact, "https://liwadates.com/contact-us/");
});

test("An unavailable result cannot display a seller card or invent a trip note", async t => {
  const { turn } = fixture(t, {
    decision: "unavailable", ids: ["liwa"], reply: "There is no honey listing.",
    note: { evidence: "bought honey", summary: "You bought honey." },
  });
  const result = await turn("Who sells honey here?");
  assert.deepEqual(result.ids, []);
  assert.equal(result.note, null);
});

test("A fresh Arabic conversation sends only recognised saved IDs", async t => {
  const { turn, requests } = fixture(t, {
    decision: "browse", ids: ["liwa", "liwa", "unknown"], reply: "مصنع ليوا للتمور",
  });
  const result = await turn("ماذا حفظت؟", { ar: true, saved: ["liwa", "unknown"] });
  assert.equal(requests[0].language, "Arabic");
  assert.deepEqual(requests[0].saved, ["liwa"]);
  assert.equal(requests[0].conversation.length, 1);
  assert.deepEqual(result.ids, ["liwa"]);
});

test("Tour enquiries use the confirmed contact, never a model URL", async t => {
  const { turn } = fixture(t, { decision:"match", ids:["invalid","adventures"], reply:"Liwa Adventures" });
  const result = await turn("Book a safari in Liwa");
  assert.deepEqual(result.ids, ["adventures"]);
  const url = new URL(inquiry(entry("adventures"), false));
  assert.equal(url.origin + url.pathname, "https://wa.me/971505611540");
  assert.match(url.searchParams.get("text"), /safari in Liwa/);
  assert.equal(result.compare, false);
});

test("Vague clues permit comparison without guessing a seller", async t => {
  const { turn } = fixture(t, {decision:"clarify",ids:["liwa"],reply:"What packaging?"});
  const result = await turn("I bought dates");
  assert.equal(result.compare,true);
  assert.deepEqual(result.ids,[]);
});

test("Order links only use known products and localised text", () => {
  for (const id of ["liwa","ghanayem"]) {
    const item=entry(id);
    assert.equal(inquiry(item,false,"unknown"),null);
    for (const [key,en,ar] of item.products) {
      for (const arabic of [true,false]) {
        const link = new URL(inquiry(item,arabic,key));
        assert.equal(link.hostname,"wa.me");
        assert.ok(link.searchParams.get("text").includes(arabic ? ar : en));
      }
    }
  }
});

test("Guide sends bounded context and excludes unrelated browser data", async t => {
  const {turn, requests} = fixture(t, {decision:"clarify", ids:[], reply:"Which box?"});
  const history = Array.from({length:11}, (_,i) => ({
    user:true, text:i ? "x".repeat(801) : "old-message", privateField:"outside-context",
  }));
  await turn("unused", {
    history, saved:["liwa", "liwa", "unknown"],
    journal:Array.from({length:7}, (_,i) => ({
      recorded:"2026-12-19", note:i < 6 ? "a".repeat(251) : "old-note",
    })),
    currentNote:"b".repeat(251), products:{liwa:["nuts"]},
  });
  const [context] = requests;
  assert.deepEqual(Object.keys(context).sort(),
    ["conversation","currentNote","journal","language","saved","today"]);
  assert.deepEqual(context.saved,["liwa"]);
  assert.equal(context.currentNote,"b".repeat(250));
  assert.deepEqual(context.conversation,Array(10).fill(["visitor","x".repeat(800)]));
  assert.deepEqual(context.journal,Array(6).fill({recorded:"2026-12-19",note:"a".repeat(250)}));
});

test("No match never names an unrelated business, even if the model suggests one", async t => {
  const { turn } = fixture(t,
    { decision:"unavailable", ids:["liwa"], reply:"Try Liwa Dates Factory for honey." },
    { decision:"match", ids:["missing"], reply:"The Market sold it." },
    { decision:"match", ids:["liwa"], reply:"Contact https://example.org/ instead." },
    { decision:"unavailable", ids:[], reply:"اتصل بمصنع ليوا للتمور" },
  );
  for (const text of ["Who sells honey?", "Which market?", "How can I contact them?"]) {
    const result = await turn(text);
    assert.deepEqual(result.ids, []);
    assert.match(result.text, /couldn’t find a match/);
    assert.doesNotMatch(result.text, /Factory|Market|example/);
  }
  const result = await turn("من يبيع العسل؟", { ar:true });
  assert.match(result.text, /لم أجد/);
  assert.deepEqual(result.ids, []);
});

test("Repeat enquiries go to the business WhatsApp channel with a product and referral source", () => {
  for (const [id, phone] of [["liwa", "971545317473"], ["ghanayem", "971507920666"]]) {
    const producer = entry(id);
    assert.equal(inquiry(producer, false), null);
    assert.deepEqual(Object.keys(producer.listings).sort(), producer.products.map(([key]) => key).sort());
    for (const [key] of producer.products) {
      assert.equal(new URL(producer.listings[key]).origin, new URL(producer.source).origin);
      for (const ar of [true, false]) {
        const draft = new URL(inquiry(producer, ar, key));
        assert.equal(draft.origin + draft.pathname, "https://wa.me/" + phone);
        assert.match(draft.searchParams.get("text"), /HeyDhafra/);
      }
    }
  }
});

test("A match ends with the evidence instead of asking for an already supplied detail", async t => {
  const { turn } = fixture(t, {
    decision: "match", ids: ["liwa"], reply: "العلبة الجلدية تطابق وصف مصنع ليوا. هل العلبة جلدية؟",
  });
  const result = await turn("العلبة جلدية والتمر محشو بالمكسرات", { ar:true });
  assert.equal(result.text, "العلبة الجلدية تطابق وصف مصنع ليوا.");
  assert.deepEqual(result.ids, ["liwa"]);
});
