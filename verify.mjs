import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ args:["--disable-webgl"],executablePath: process.env.CHROME });
try {
  for (const width of [393, 1440]) {
    const p = await browser.newPage({
      offline: true,
      viewport: { width, height: width === 393 ? 844 : 900 },
    });
    await p.goto(pathToFileURL("Natural-Aromas.html").href);
    await p.waitForTimeout(1400);
    const check = await p.evaluate(async () => {
      const get = (s) => document.querySelector(s);
      const d = get(".film6").offsetHeight - get(".pin6").offsetHeight;
      const data = [];
      for (const v of [0, 0.25, 0.5, 0.75, 1, 1, 0.75, 0.5, 0.25, 0]) {
        scrollTo(0, d * v);
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
        data.push([
          getComputedStyle(get(".fallback8")).transform,
          get(".add6").getBoundingClientRect().top,
        ]);
      }
      return data;
    });
    assert.deepEqual(check.slice(0, 5), check.slice(5).reverse());
    const ys = check.map((a) => a[1]);
    console.log(ys);
    assert.ok(Math.max(...ys) - Math.min(...ys) < 1);
    for (const [i, s] of [
      "Zielona herbata",
      "Owoc pomarańczy",
      "Brzoskwinia",
    ].entries()) {
      await p
        .locator(".pager6 button")
        .nth(i + 2)
        .click();
      await p.locator(".add6").click();
      await p.locator("dialog .line").last().waitFor();
      assert.ok(
        (await p.locator("dialog .line").allTextContents()).some((t) =>
          t.includes(s),
        ),
      );
      await p.keyboard.press("Escape");
    }
    console.log(
      width,
      "PASS reversible scroll, CTA position and 3 product selections",
    );
    await p.close();
  }
} finally {
  await browser.close();
}
