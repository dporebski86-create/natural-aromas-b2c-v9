import { chromium } from "playwright";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4192, strictPort: true },
});
const b = await chromium.launch({
  args:["--disable-webgl"],executablePath: process.env.CHROME || undefined,
});
console.log("Chromium", b.version());
try {
  await Promise.all(
    [360, 393, 768, 1024, 1440].map(async (width) => {
      const ctx = await b.newContext({
        viewport: { width, height: width > 900 ? 900 : 844 },
        reducedMotion: [1440, 393].includes(width) ? "no-preference" : "reduce",
      });
      const p = await ctx.newPage(),
        errors = [];
      p.setDefaultTimeout(15000);
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const l = (s) => p.locator(s).first();
      const check = async (name) => {
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(100);
        assert.equal(
          await p.evaluate(() => document.documentElement.scrollWidth),
          width,
          width + name,
        );
        if (name === "start" || [393, 1440].includes(width))
          await p.screenshot({
            path: "QA/" + width + "-" + name + ".jpg",
            quality: 86,
            animations: "disabled",
          });
        if (width === 1440) {
          const result = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          console.log(
            name,
            "axe",
            result.violations.map((v) => [v.id, v.nodes[0].target.join(" ")]),
          );
        }
      };
      await p.goto("http://127.0.0.1:4192/");
      await l("h1").waitFor();
      const motion = [1440, 393].includes(width);
      const scene = async (i, name) => {
        await l(".chapter" + i).waitFor();
        await p.waitForTimeout(motion ? 1050 : 120);
        assert.equal(
          await l(".buy6 a").getAttribute("href"),
          "#produkt/" + ["0-0", "1-4", "0-8"][i],
        );
        await check(name);
      };
      await scene(0, "start");
      await l(".pager6 button:nth-child(2)").click();
      await scene(1, "cytrus");
      await l(".add6").click();
      await l(".suggest").waitFor();
      await l(".suggest .quick").click();
      assert.equal(await p.locator("dialog .line").count(), 2);
      await l('dialog [aria-label="Usuń produkt"]').click();
      await l('dialog [aria-label="Usuń produkt"]').click();
      await p.keyboard.press("Escape");
      await l(".pager6 button:nth-child(2)").click();
      await scene(2, "brzoskwinia");
      await l(".pager6 button").click();
      await l(".chapter1").waitFor();
      await l(".buildrow input").uncheck();
      assert.match(await l(".bundle").innerText(), /238,00/);
      await l(".bundle").click();
      await p.getByText(/Razem.*238,00/).waitFor();
      await check("rytual");
      await l('dialog [aria-label="Usuń produkt"]').click();
      await l('dialog [aria-label="Usuń produkt"]').click();
      await p.keyboard.press("Escape");
      await l(".options button:nth-child(4)").click();
      assert.equal(
        await l(".collection-link").getAttribute("href"),
        "#zapach/Lawenda",
      );
      await l(".scent-list .under").click();
      assert.equal(await p.locator(".options button").count(), 17);
      await l(".scent-list .under").click();
      await l(".options button").click();
      await l("#kolekcje").evaluate((e) => e.scrollIntoView());
      await p.waitForTimeout(850);
      await check("zapachy");
      await l(".switches button:nth-child(2)").click();
      assert.equal(await l(".steps a").getAttribute("href"), "#produkt/0-1");
      await l(".switches button:nth-child(3)").click();
      assert.equal(await l(".steps a").getAttribute("href"), "#produkt/1-2");
      await l(".switches button").click();
      if (width < 1000) {
        await l(".mobile").click();
        await p.keyboard.press("Escape");
        await p.locator("dialog").waitFor({ state: "hidden" });
        await l(".mobile").click();
        await l("dialog nav a").focus();
      } else await l("header nav a").focus();
      await p.keyboard.press("Enter");
      await l(".grid article").waitFor();
      assert.equal(await p.locator("article").count(), 52);
      await check("katalog");
      await l("input[type=search]").fill("sol");
      await l(".filters select").selectOption("0");
      assert.equal(await p.locator("article").count(), 17);
      await l("[aria-label=Sortowanie]").selectOption("desc");
      await l("[aria-label=Zapach]").selectOption("Zielona herbata");
      assert.equal(await p.locator("article").count(), 1);
      await l("article button").click();
      await l("article a").click();
      await l(".detail").waitFor();
      await check("produkt");
      await l(".view").click();
      await l(".zoom[open]").waitFor();
      await p.keyboard.press("ArrowRight");
      assert.match(await l(".zoom img").getAttribute("src"), /campaign0/);
      await check("galeria");
      await l(".lens button").click();
      assert.equal(
        await l(".lens button").getAttribute("aria-pressed"),
        "true",
      );
      await l(".lens button").click();
      await p.keyboard.press("Escape");
      await p.goBack();
      await l(".filters").waitFor();
      assert.equal(await l("input[type=search]").inputValue(), "sol");
      assert.equal(
        await l("[aria-label=Zapach]").inputValue(),
        "Zielona herbata",
      );
      assert.equal(await p.locator("article").count(), 1);
      await l("article a").click();
      await l(".detail").waitFor();
      await l(".detail select").selectOption("0-1");
      await p.waitForURL(/0-1$/);
      await l('[aria-label="Zdjęcie 2"]').click();
      await l(".buy .btn").click();
      await l("dialog .qty button:last-child").click();
      await p.getByText(/Razem.*50,00/).waitFor();
      await check("koszyk");
      await l("dialog a.btn").click();
      await l(".checkout").waitFor();
      await check("checkout");
      await p.reload();
      await l(".checkout .line").waitFor();
      assert.ok(await l(".checkout .btn").isDisabled());
      await l('[aria-label="Usuń produkt"]').click();
      await p.getByText("Koszyk jest pusty.").waitFor();
      await l("form input[type=email]").fill("test@example.org");
      await l("form input[type=checkbox]").check();
      await l("form button").click();
      await p.getByText(/Symuluj/).click();
      await p.getByText(/Symulacja zakończona/).waitFor();
      assert.deepEqual(errors, []);
      console.log(width, "PASS");
      await ctx.close();
    }),
  );
} finally {
  await b.close();
  server.httpServer.close();
}
