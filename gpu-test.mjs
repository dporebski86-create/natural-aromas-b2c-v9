import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
  executablePath: process.env.CHROME || undefined,
});
try {
  for (const [width, height] of [
    [393, 844],
    [1280, 800],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, offline: true });
    const errors = [];
    p.on("pageerror", (m) => errors.push(m.message));
    await p.goto(pathToFileURL("Natural-Aromas.html").href);
    await p.waitForSelector(".ready8");
    await p.locator(".pause8").click();
    for (const x of [0, 0.25, 0.5, 0.75, 1, 0.5, 0]) {
      await p.evaluate(
        (x) =>
          scrollTo(
            0,
            x * (document.querySelector(".film6").offsetHeight - innerHeight),
          ),
        x,
      );
      await p.waitForFunction(
        (x) =>
          Math.abs(
            Number(document.querySelector("canvas").dataset.progress) - x,
          ) < 0.002,
        x,
      );
      const open = await p.locator("canvas").getAttribute("data-open");
      if (x === 0 || x === 1) assert.equal(Number(open), 0);
      if (x === 0.5) assert.equal(Number(open), 1);
      if (x !== 1) await p.waitForTimeout(900);
      await p.screenshot({
        path: "QA/gl-" + width + "-" + x + ".jpg",
        quality: 94,
      });
      console.log(width, x, open);
    }
    for (let i = 1; i <= 2; i++) {
      await p.locator(".pager6 button").nth(1).click();
      await p.waitForSelector(".chapter" + i + ".ready8 canvas[data-progress]");
      await p.waitForTimeout(900);
      await p.screenshot({
        path: "QA/gl-" + width + "-variant" + i + ".jpg",
        quality: 90,
      });
    }
    assert.deepEqual(errors, []);
    await p.close();
    console.log(width, "3D PASS");
  }
} finally {
  await b.close();
}
