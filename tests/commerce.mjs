import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ledger } from "../server/ledger.mjs";
import { start } from "../server/local.mjs";
const create = (cart = { "0-0": 2 }) => ({
  token: randomUUID(),
  cart,
  amount: 1,
});
test("52 warianty, brak cen, walidacja ilości i wycofanie całego koszyka", () => {
  const d = ledger(":memory:");
  assert.equal(d.snapshot().stock.length, 52);
  for (const cart of [
    {},
    { "0-0": 1, "4-6": 1 },
    { "5-6": 1 },
    { "1-9": 1 },
    { "0-0": 0 },
    { "0-0": 0.3 },
    { "0-0": -3 },
    { "0-0": 2, "1-0": 11 },
  ])
    assert.throws(() => d.create(create(cart)));
  assert.equal(d.snapshot().stock[0].qty, 10);
  assert.equal(d.snapshot().orders.length, 0);
  d.close();
});
test("Cena serwera, powtórzenie i kolizja tokenu, anulowanie raz", () => {
  const d = ledger(":memory:"),
    req = create(),
    order = d.create(req);
  assert.equal(order.amount, 5000);
  assert.deepEqual(d.create(req), order);
  assert.throws(() => d.create({ ...req, cart: { "1-1": 1 } }));
  assert.equal(d.snapshot().stock[0].qty, 8);
  assert.throws(() => d.update({ id: order.id, status: "packed" }));
  for (let n = 0; n < 2; n++) d.update({ id: order.id, status: "cancelled" });
  assert.equal(d.snapshot().stock[0].qty, 10);
  assert.throws(() => d.update({ id: order.id, status: "paid" }));
  d.close();
});
test("Ochrona przed nadpisaniem nowego stanu i sprzedażą ostatniej sztuki dwukrotnie", () => {
  const d = ledger(":memory:");
  const r = { id: "0-0", qty: 1, rev: 0 };
  d.adjust(r);
  assert.throws(() => d.adjust(r));
  d.create(create({ "0-0": 1 }));
  assert.throws(() => d.create(create({ "0-0": 1 })));
  assert.equal(d.snapshot().stock[0].qty, 0);
  d.close();
});
test("Restart bazy, brak podwójnego zdarzenia rozliczeniowego", () => {
  const dir = mkdtempSync(join(tmpdir(), "na-")),
    path = join(dir, "test.db");
  try {
    const d = ledger(path),
      req = create({ "1-4": 2, "0-0": 1 }),
      o = d.create(req);
    for (let n = 0; n < 2; n++) d.update({ id: o.id, status: "paid" });
    d.update({ id: o.id, status: "packed" });
    d.close();
    const next = ledger(path);
    assert.equal(next.snapshot().orders[0].status, "packed");
    assert.deepEqual(next.create(req), o);
    const paid = next
      .snapshot()
      .events.filter((e) => e.event === "billing.test_ready");
    assert.equal(paid.length, 1);
    assert.equal(paid[0].payload.grossMinor, 24300);
    assert.equal(paid[0].payload.test, true);
    next.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("API lokalne odrzuca niezalogowany dostęp, obce źródło i błędny klucz", async () => {
  const app = await start({
    path: ":memory:",
    secret: randomBytes(32).toString("hex"),
    port: 0,
  });
  try {
    const origin = "http://127.0.0.1:" + app.address().port;
    for (const [path, status] of [
      ["admin", 401],
      ["login", 401],
      ["stock", 401],
      ["status", 401],
      ["trial", 403],
    ]) {
      const r = await fetch(origin + "/api/" + path, {
        method: "POST",
        headers: {
          origin: path === "trial" ? "https://example.invalid" : origin,
          "content-type": "application/json",
        },
        body: "{}",
      });
      assert.equal(r.status, status);
    }
  } finally {
    app.close();
  }
});
