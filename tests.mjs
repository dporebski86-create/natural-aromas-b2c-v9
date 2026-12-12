import test from "node:test";
import assert from "node:assert/strict";
import { products, total, clean, find } from "./src/data.ts";
test("Katalog", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, 52);
  assert.deepEqual(
    products.filter((p) => !p.price).map((p) => p.id),
    ["4-6", "5-6"],
  );
});
test("Ceny detaliczne", () =>
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((f) => find(f + "-0").price),
    [25, 109, 129, 26, 32, 49, 35],
  ));
test("Koszyk", () => {
  assert.equal(total({ "0-0": 2, "1-0": 1 }), 159);
  assert.equal(total({ "0-0": 2, "4-6": 1 }), null);
});
test("Polskie znaki", () => assert.equal(clean("SÓL żółć"), "sol zolc"));
