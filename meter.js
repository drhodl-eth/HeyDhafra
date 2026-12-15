import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { digest, browserSession, usagePrice } from "./session.js";
export { browserSession } from "./session.js";

// One SQLite statement checks and reserves all scopes, even across simultaneous connections.
export function createMeter(
  path = fileURLToPath(new URL("./.usage.sqlite", import.meta.url)),
  clock = Date.now,
) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS usage (
      id INTEGER PRIMARY KEY, day TEXT NOT NULL, provider TEXT NOT NULL,
      reserved INTEGER NOT NULL, input INTEGER, output INTEGER
    ) STRICT;
    CREATE TABLE IF NOT EXISTS local_secret (id INTEGER PRIMARY KEY, secret BLOB NOT NULL) STRICT;
    INSERT OR IGNORE INTO local_secret VALUES (1,randomblob(32));`);
  const columns = db
    .prepare("PRAGMA table_info(usage)")
    .all()
    .map((c) => c.name);
  for (const [name, type] of [
    ["ms", "INTEGER"],
    ["sid", "TEXT"],
    ["network", "TEXT"],
  ]) {
    if (!columns.includes(name))
      db.exec("ALTER TABLE usage ADD COLUMN " + name + " " + type);
  }
  db.exec(
    "CREATE INDEX IF NOT EXISTS daily ON usage(day,provider); CREATE INDEX IF NOT EXISTS recent ON usage(ms)",
  );
  const secret = db
    .prepare("SELECT secret FROM local_secret WHERE id=1")
    .get().secret;
  const reserve =
    db.prepare(`INSERT INTO usage(day,provider,reserved,ms,sid,network)
    SELECT :day,:provider,:amount,:now,:sid,:network
    WHERE (SELECT count(*) FROM usage WHERE ms>:since AND sid=:sid)<12
      AND (SELECT count(*) FROM usage WHERE ms>:since AND network=:network)<24
      AND (SELECT count(*) FROM usage WHERE ms>:since)<30
      AND (SELECT coalesce(sum(reserved),0) FROM usage WHERE day=:day AND provider=:provider)+:amount<=:maximum
      AND (SELECT coalesce(sum(reserved),0) FROM usage WHERE day=:day AND provider=:provider AND sid=:sid)+:amount<=:sessionLimit
      AND (SELECT coalesce(sum(reserved),0) FROM usage WHERE day=:day AND provider=:provider AND network=:network)+:amount<=:ipLimit`);
  const settle = db.prepare(
    "UPDATE usage SET input=?,output=?,reserved=? WHERE id=? AND provider='anthropic' AND input IS NULL",
  );
  return {
    session(cookie) {
      return browserSession(secret, cookie, clock());
    },
    reserve(provider, amount, maximum, identity) {
      if (
        !identity?.id ||
        !identity?.ip ||
        ![amount, maximum].every((n) => Number.isSafeInteger(n) && n > 0)
      )
        throw Error("budget");
      const now = clock();
      const day = new Date(now + 4 * 3600000).toISOString().slice(0, 10);
      const result = reserve.run({
        day,
        provider,
        amount,
        now,
        since: now - 60000,
        sid: digest(secret, "session:" + identity.id),
        network: digest(secret, "ip:" + identity.ip),
        maximum,
        sessionLimit: Math.floor(maximum / 4),
        ipLimit: Math.floor(maximum / 2),
      });
      if (!result.changes) throw Error("budget");
      return result.lastInsertRowid;
    },
    settle(id, usage) {
      const price = usagePrice(usage);
      if (price !== null) settle.run(usage.input_tokens, usage.output_tokens, price, id);
    },
    close() {
      db.close();
    },
  };
}
