import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { products } from "../src/data.ts";
export class Problem extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function check(valid, message, status = 400) {
  if (!valid) throw new Problem(status, message);
}
export const catalog = products.map(({ id, s, name, size, price }) => ({
  id,
  s,
  name,
  size,
  cents: price === null ? null : Math.round(price * 100),
}));
export function ledger(path) {
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS stock(id TEXT PRIMARY KEY,qty INTEGER NOT NULL CHECK(qty>=0),rev INTEGER NOT NULL DEFAULT 0);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, token TEXT UNIQUE, created TEXT, lines TEXT, amount INTEGER, status TEXT, cart TEXT);
 CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY,event TEXT NOT NULL, payload TEXT NOT NULL,created TEXT DEFAULT CURRENT_TIMESTAMP);`);
  const get = (q, ...v) => db.prepare(q).get(...v);
  const run = (q, ...v) => db.prepare(q).run(...v);
  const all = (q, ...v) => db.prepare(q).all(...v);
  function tx(work) {
    db.exec("BEGIN IMMEDIATE");
    try {
      const data = work();
      db.exec("COMMIT");
      return data;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  tx(() =>
    catalog.forEach((p) =>
      run(
        "INSERT OR IGNORE INTO stock(id,qty) VALUES(?,?)",
        p.id,
        p.cents === null ? 0 : 10,
      ),
    ),
  );
  function log(event, payload) {
    run(
      "INSERT INTO events(event,payload) VALUES(?,?)",
      event,
      JSON.stringify(payload),
    );
  }
  function create({ cart, token }) {
    check(
      typeof token === "string" && /^[a-f0-9-]{36}$/.test(token),
      "Brak identyfikatora próby.",
    );
    check(
      cart &&
        typeof cart === "object" &&
        !Array.isArray(cart) &&
        Object.keys(cart).length > 0 &&
        Object.keys(cart).length <= 52,
      "Niepoprawny koszyk.",
    );
    const items = Object.entries(cart).sort(([a], [b]) => a.localeCompare(b));
    const body = JSON.stringify(items);
    return tx(() => {
      const old = get("SELECT id,amount,cart FROM orders WHERE token=?", token);
      if (old) {
        check(old.cart === body, "Identyfikator użyty z innym koszykiem.", 409);
        return { id: old.id, amount: old.amount };
      }
      const lines = items.map(([id, n]) => {
        const p = catalog.find((c) => c.id === id);
        check(
          p && p.cents !== null && Number.isInteger(n) && n >= 1 && n <= 99,
          "Nieprawidłowy wariant, ilość lub brak ceny.",
        );
        check(
          run(
            "UPDATE stock SET qty=qty-?,rev=rev+1 WHERE id=? AND qty>=?",
            n,
            id,
            n,
          ).changes === 1,
          "Za mały stan testowy dla " + p.s + " · " + p.name,
          409,
        );
        return { ...p, n };
      });
      const amount = lines.reduce((a, b) => a + b.cents * b.n, 0),
        id = randomUUID();
      run(
        "INSERT INTO orders VALUES(?,?,?,?,?,?,?)",
        id,
        token,
        new Date().toISOString(),
        JSON.stringify(lines),
        amount,
        "pending",
        body,
      );
      log("order.test_created", { id, amount });
      return { id, amount };
    });
  }
  function update({ id, status }) {
    check(
      typeof id === "string" &&
        ["cancelled", "paid", "packed"].includes(status),
      "Nieznana operacja.",
    );
    return tx(() => {
      const order = get("SELECT * FROM orders WHERE id=?", id);
      check(order, "Nie znaleziono zamówienia.", 404);
      if (status === order.status) return { id, status };
      check(
        (order.status === "pending" &&
          ["cancelled", "paid"].includes(status)) ||
          (order.status === "paid" && status === "packed"),
        "Niedozwolona zmiana statusu.",
        409,
      );
      const lines = JSON.parse(order.lines);
      if (status === "cancelled")
        for (const p of lines)
          run("UPDATE stock SET qty=qty+?,rev=rev+1 WHERE id=?", p.n, p.id);
      run("UPDATE orders SET status=? WHERE id=?", status, id);
      log("order." + status, { id });
      if (status === "paid")
        log("billing.test_ready", {
          schema: "natural-aromas.billing.v1",
          test: true,
          eventId: randomUUID(),
          orderId: id,
          currency: "PLN",
          grossMinor: order.amount,
          lines,
        });
      return { id, status };
    });
  }
  function adjust({ id, qty, rev }) {
    check(
      typeof id === "string" &&
        Number.isInteger(qty) &&
        qty >= 0 &&
        qty <= 100000 &&
        Number.isInteger(rev),
      "Niepoprawna ilość.",
    );
    return tx(() => {
      check(
        run(
          "UPDATE stock SET qty=?,rev=rev+1 WHERE id=? AND rev=?",
          qty,
          id,
          rev,
        ).changes === 1,
        "Odśwież panel. Stan zmienił się w międzyczasie.",
        409,
      );
      log("stock.adjusted", { id, qty, rev });
      return { id, qty };
    });
  }
  function snapshot() {
    return {
      orders: all(
        "SELECT id,created,lines,amount,status FROM orders ORDER BY created DESC",
      ).map((o) => ({ ...o, lines: JSON.parse(o.lines) })),
      stock: catalog.map((p) => ({
        ...p,
        ...get("SELECT qty,rev FROM stock WHERE id=?", p.id),
      })),
      events: all("SELECT * FROM events ORDER BY seq DESC").map((e) => ({
        ...e,
        payload: JSON.parse(e.payload),
      })),
    };
  }
  return { create, adjust, update, snapshot, close: () => db.close() };
}
