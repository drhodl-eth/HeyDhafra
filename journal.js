import { entry } from "./catalog.js";

export const dubaiDay = (time) =>
  new Date(time + 4 * 3600000).toISOString().slice(0, 10);

// Keep the note tied to its conversation so deleting a chat removes its context.
export function addNote(notes, day, note, threadId, id) {
  const rest = notes.filter((n) => n.day !== day || n.threadId !== threadId);
  if (!note) return rest;
  return [{ day, threadId, id, text: note }, ...rest].slice(0, 60);
}

export function tripNotes(threads, legacy, ar) {
  const notes = [];
  for (const thread of threads) {
    if (thread.notes) {
      notes.push(...thread.notes);
      continue;
    }
    // Older chats only show what was searched for. A result never proves a visit.
    const matches = new Set(
      thread.messages.flatMap((m) => (m.user ? [] : m.ids || [])).filter(entry),
    );
    if (!matches.size || !Number.isFinite(thread.time)) continue;
    const names = [...matches].map((id) =>
      ar ? entry(id).ar : entry(id).name,
    );
    notes.push({
      threadId: thread.id,
      day: dubaiDay(thread.time),
      id: thread.id,
      text: ar
        ? "بحثت عن " + names.join("، ") + "."
        : "You looked up " + names.join(", ") + ".",
    });
  }
  notes.sort((a, b) => b.day.localeCompare(a.day));
  if (legacy.trim()) notes.push({ id: "legacy", text: legacy.trim(), day: "" });
  const unique = new Set();
  return notes.filter((note) => {
    const key = note.day + note.text;
    if (unique.has(key)) return false;
    unique.add(key);
    return true;
  });
}

export function contextFor(notes) {
  return notes
    .slice(0, 6)
    .map(({ day, text }) => ({
      recorded: day || null,
      note: text.slice(0, 250),
    }));
}

export function extractNote(candidate, latest) {
  if (!candidate || typeof latest !== "string") return null;
  const { summary, evidence } = candidate;
  if (
    typeof summary !== "string" ||
    typeof evidence !== "string" ||
    evidence.trim().length < 3 ||
    !latest.includes(evidence.trim()) ||
    !summary.trim() ||
    /\b(?:bookmarks?|saved|unsaved)\b|المحفوظات|حفظت/i.test(summary) ||
    summary.length > 250 ||
    /https?:|@|\d{7}/i.test(summary)
  )
    return null;
  return summary.trim();
}
