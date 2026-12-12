import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
try {
  for (const width of [360, 1440]) {
    const p = await b.newPage({
      offline: true,
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(4500);
    await p.goto(pathToFileURL("Natural-Aromas.html").href);
    const l = (s) => p.locator(s);
    assert.equal(
      await l(".leaf6").evaluate((e) => getComputedStyle(e).animationName),
      "none",
    );
    for (const [i, prices] of [
      [0, [32, 109, 129]],
      [1, [25, 49, 26]],
      [2, [109, 129, 35]],
    ]) {
      await l(".switches button").nth(i).click();
      for (let n = 0; n < 8; n++) {
        let sum = 0;
        for (let k = 0; k < 3; k++) {
          const checked = !!(n & (1 << k));
          await l(".buildrow input").nth(k).setChecked(checked);
          if (checked) sum += prices[k];
        }
        assert.ok((await l(".bundle").innerText()).includes(sum + ",00"));
        assert.equal(await l(".bundle").isDisabled(), !n);
      }
      await l(".bundle").click();
      assert.equal(await l("dialog .line").count(), 3);
      for (let k = 0; k < 3; k++)
        await l('dialog [aria-label="Usuń produkt"]').first().click();
      await p.keyboard.press("Escape");
    }
    await l(".rail .instant").first().click();
    await p.getByText("Razem 25,00 zł").waitFor();
    console.log(
      width,
      "PASS 24 combinations, 3 complete rituals, quick add, reduced animation",
    );
    await p.close();
  }
} finally {
  await b.close();
}
