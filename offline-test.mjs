import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { products } from "./src/data.ts";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
const url = pathToFileURL("Natural-Aromas.html").href;
const errors = [];
try {
  const p = await b.newPage({ offline: true, reducedMotion: "reduce" });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("requestfailed", (r) => errors.push(r.url().slice(0, 60)));
  p.setDefaultTimeout(4000);
  await p.goto(url);
  for (const width of [
    320, 360, 375, 390, 393, 414, 430, 480, 600, 700, 701, 740, 768, 820, 950,
    951, 999, 1000, 1024, 1100, 1101, 1280, 1366, 1440, 1600, 1920, 2560,
  ]) {
    await p.setViewportSize({ width, height: width < 701 ? 820 : 1000 });
    const heights = [];
    for (let i = 0; i < 3; i++) {
      const result = await p.evaluate(async () => {
        const $ = (s) => document.querySelector(s);
        const rect = (s) => $(s).getBoundingClientRect();
        await $(".fallback8").decode();
        const overlap = (a, b) => {
          const x = rect(a),
            y = rect(b);
          return (
            x.left < y.right &&
            x.right > y.left &&
            x.bottom > y.top &&
            x.top < y.bottom
          );
        };
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          overlap:
            overlap(".pager6", ".buy6 a") ||
            overlap(".pager6", "h1") ||
            overlap("header .logo", ".tools") ||
            overlap("header nav", "header .logo") ||
            overlap(".buy6 a", ".add6") ||
            overlap(".pager6", ".add6"),
          height: rect(".film6").height,
          button: rect(".add6").right <= innerWidth,
          photo: Array.from(document.querySelectorAll(".fallback8")).every(
            (e) => {
              const r = e.getBoundingClientRect();
              return r.width >= innerWidth * .30 && e.naturalWidth > 0;
            },
          ),
        };
      });
      if (result.overflow || result.overlap || !result.button || !result.photo)
        errors.push([width, i, result]);
      heights.push(result.height);
      await p
        .locator(".pager6 button")
        .nth(1)
        .evaluate((el) => el.click());
      await p.locator(".chapter" + ((i + 1) % 3)).waitFor();
    }
    if (new Set(heights).size !== 1) errors.push([width, heights]);
  }
  console.log("27 widths, three slides, errors", errors);
  await p.setViewportSize({ width: 393, height: 844 });
  for (const product of products) {
    await p.evaluate((id) => (location.hash = "produkt/" + id), product.id);
    await p.waitForFunction(
      (id) => document.querySelector(".detail select")?.value === id,
      product.id,
    );
    const details = await p.evaluate(async () => {
      await document.querySelector(".product-shot").decode();
      return [
        document.querySelector("h1").innerText,
        document.documentElement.scrollWidth,
      ];
    });
    assert.equal(details[0], product.name);
    assert.equal(details[1], 393);
  }
  console.log("52 variants OK");
  await p.goto(url + "#produkt/4-6");
  await p.locator(".buy .btn").click();
  await p
    .locator("dialog[open]")
    .getByText(/Razem Cena do potwierdzenia/)
    .waitFor();
  await p.locator("dialog[open] .btn").click();
  assert.ok(await p.locator(".checkout button.btn").isDisabled());
  console.log("Missing price and disabled checkout OK");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
