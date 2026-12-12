import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  args:["--disable-webgl"],executablePath: process.env.CHROME || undefined,
});
try {
  for (const [width, height] of [
    [393, 844],
    [768, 1024],
    [1440, 900],
  ]) {
    const p = await browser.newPage({
      offline: true,
      viewport: { width, height },
    });
    await p.goto(pathToFileURL("Natural-Aromas.html").href);
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(async () => {
      const $ = (s) => document.querySelector(s);
      const positions = new Set(),
        chapters = new Set(),
        issues = [];
      const track = $(".film6").offsetHeight - $(".pin6").offsetHeight;
      for (let k = 0; k <= 40; k++) {
        scrollTo(0, (track * k) / 40);
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        );
        positions.add(getComputedStyle($(".fallback8")).transform);
        if (k === 13 || k === 27) $(".pager6 button:nth-child(2)").click();
        chapters.add($(".film6").className);
        const { top } = $("header").getBoundingClientRect();
        if (Math.abs(top) > 1 || document.body.scrollWidth > innerWidth)
          issues.push(k);
      }
      return [positions.size, chapters.size, issues];
    });
    assert.ok(r[0] > 20);
    assert.equal(r[1], 3);
    assert.deepEqual(r[2], []);
    await p.evaluate(() => scrollTo(0, 0));
    await p.mouse.move(50, 125);
    await p.waitForTimeout(430);
    const angle = () =>
      p.locator(".leaf6").evaluate((el) => getComputedStyle(el).translate);
    const start = await angle();
    await p.mouse.move(width - 80, 400);
    await p.waitForTimeout(430);
    assert.notEqual(start, await angle());
    console.log(width, "PASS 41 scroll points + pointer parallax", r);
    await p.close();
  }
} finally {
  await browser.close();
}
