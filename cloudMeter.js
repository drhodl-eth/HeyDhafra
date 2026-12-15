import { digest, browserSession, usagePrice } from "./session.js";
import { dubaiDay } from "./journal.js";
import { createSecretKey } from "node:crypto";

// One SQLite-backed Durable Object serializes all reservations across locations.
export function cloudMeter(sql, clock = Date.now) {
  sql.exec("CREATE TABLE IF NOT EXISTS signing(id INTEGER PRIMARY KEY, value BLOB NOT NULL)");
  sql.exec("INSERT OR IGNORE INTO signing VALUES(1,randomblob(32))");
  const signingKey = createSecretKey(sql.exec("SELECT value FROM signing WHERE id=1").one().value);
  sql.exec("CREATE TABLE IF NOT EXISTS totals(day TEXT, provider TEXT, scope TEXT, spent INTEGER, PRIMARY KEY(day,provider,scope))");
  sql.exec("CREATE TABLE IF NOT EXISTS recent(ms INTEGER, session TEXT, network TEXT)");
  let lastDay;
  return {
    session(cookie) {
      return browserSession(signingKey, cookie || "", clock());
    },
    reserve(provider, amount, maximum, identity) {
      if (!identity?.id || !identity?.ip ||
          ![maximum,amount].every(v => Number.isSafeInteger(v) && v > 0)) throw Error("budget");
      const now = clock(), day = dubaiDay(now);
      if (day !== lastDay) {
        sql.exec("DELETE FROM totals WHERE day < ?", day);
        lastDay = day;
      }
      const sid = digest(signingKey, "s:" + identity.id);
      const network = digest(signingKey, "ip:" + identity.ip);
      sql.exec("DELETE FROM recent WHERE ms <= ?", now - 60000);
      const rates = sql.exec("SELECT count(*) n, sum(session=?) s, sum(network=?) ip FROM recent",sid,network).one();
      if (rates.n >= 30 || rates.s >= 12 || rates.ip >= 24) throw Error("budget");
      const scopes = [["all", 1], [sid, 4], [network, 2]];
      const change = (delta) => {
        sql.exec(`INSERT INTO totals VALUES (?,?,?,?),(?,?,?,?),(?,?,?,?)
          ON CONFLICT(day,provider,scope) DO UPDATE SET spent=spent+excluded.spent`,
          ...scopes.flatMap(([scope])=>[day,provider,scope,delta]));
      };
      for (const [scope, divisor] of scopes) {
        const row = sql.exec("SELECT spent FROM totals WHERE day=? AND provider=? AND scope=?",day,provider,scope).toArray()[0];
        if ((row?.spent || 0) + amount > Math.floor(maximum/divisor)) throw Error("budget");
      }
      // Synchronous through the write, before the provider call can start.
      sql.exec("INSERT INTO recent VALUES(?,?,?)",now,sid,network);
      change(amount);
      let settled = false;
      return usage => {
        const price = usagePrice(usage);
        if (settled || provider !== "anthropic" || price === null || day !== dubaiDay(clock())) return;
        settled = true;
        change(price - amount);
      };
    },
    settle(reservation, usage) { reservation(usage); },
  };
}
