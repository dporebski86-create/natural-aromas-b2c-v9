import { chromium } from "playwright";
import { start } from "../server/local.mjs";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("QA", { recursive: true });
const secret = randomBytes(32).toString("hex");
const app = await start({ path: ":memory:", secret, port: 0 });
const origin = "http://127.0.0.1:" + app.address().port;
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  const p = await b.newPage({
    viewport: { width: 1440, height: 940 },
    reducedMotion: "reduce",
  });
  const issues = [];
  p.on("pageerror", (e) => issues.push(e.message));
  p.setDefaultTimeout(7500);
  for (const id of ["1-4", "0-8", "0-0"]) {
    await p.goto(origin + "/#produkt/" + id);
    await p.locator(".buy .btn").click();
    await p.locator("dialog a.btn").click();
    await p.getByText("Zapisz zamówienie testowe").click();
    await p.getByText(/Zapisano próbę/).waitFor();
    await p.locator(".checkout [aria-label='Usuń produkt']").click();
  }
  await p.goto(origin + "/#admin");
  await p.locator("input[name=key]").fill(secret);
  await p.getByText("Zaloguj", { exact: true }).click();
  await p.getByText("Symuluj wpłatę").last().click();
  await p.getByText("Oznacz jako spakowane").click();
  await p.getByText("Spakowano", { exact: true }).waitFor();
  await p.getByText("Symuluj wpłatę").last().click();
  await p.getByText("Oznacz jako spakowane").waitFor();
  await p.screenshot({ path: "QA/panel.png", fullPage: true });
  await p.getByText("Anuluj próbę").click();
  await p.getByText("Anulowano").waitFor();
  await p.getByText("Magazyn", { exact: true }).click();
  await p.getByLabel("Stan 0-0", { exact: true }).fill("17");
  await p.locator(".item9 button").first().click();
  await p.locator(".item9 button:disabled").first().waitFor();
  await p.reload();
  await p.getByText("Magazyn", { exact: true }).click();
  assert.equal(
    await p.getByLabel("Stan 0-0", { exact: true }).inputValue(),
    "17",
  );
  await p.getByText("Rozliczenia", { exact: true }).click();
  assert.equal(await p.locator("[download]").count(), 2);
  const link = await p.locator("[download]").first().getAttribute("href");
  assert.equal(JSON.parse(decodeURIComponent(link.split(",")[1])).test, true);
  for (const width of [320, 393, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 844 });
    for (const label of ["Zamówienia", "Magazyn", "Rozliczenia", "Historia"]) {
      await p.locator("aside button").filter({ hasText: label }).click();
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        label + " " + width,
      );
      if (width === 393 && label === "Zamówienia")
        await p.screenshot({ path: "QA/panel-mobile.png", fullPage: true });
    }
  }
  await p.getByText("Wyloguj").click();
  await p.locator("input[name=key]").waitFor();
  assert.deepEqual(issues, []);
  console.log(
    "PASS storefront -> 3 trial orders -> admin login -> simulated payment -> packing -> cancellation -> stock persist -> billing JSON -> mobile -> logout",
  );
} finally {
  await b.close();
  app.close();
}
