import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { homedir } from "node:os";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ledger, Problem } from "./ledger.mjs";
const dir = fileURLToPath(new URL("../dist/", import.meta.url));
const random = () => randomBytes(32).toString("hex");
const types = {
  ".html": "text/html; charset=utf-8",
  ".webp": "image/webp",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
export async function start({ path, secret, port = 4178 }) {
  const store = ledger(path),
    sessions = new Map();
  let tries = [];
  const app = createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    const reply = (data) => res.end(JSON.stringify(data));
    try {
      const host = "127.0.0.1:" + app.address().port;
      if (req.headers.host !== host)
        throw new Problem(403, "Niepoprawny host.");
      const route = new URL(req.url, "http://" + host).pathname;
      if (req.method === "GET" && !route.startsWith("/api/")) {
        const name = route === "/" ? "index.html" : route.slice(1);
        if (
          !/^(assets\/)?[a-zA-Z0-9_.-]+$/.test(name) ||
          !Object.hasOwn(types, extname(name)) ||
          !existsSync(join(dir, name))
        )
          throw new Problem(404, "Brak pliku.");
        let data = readFileSync(join(dir, name));
        if (name === "index.html")
          data = data
            .toString()
            .replace(
              "</head>",
              '<meta name="na-local" content="sandbox"></head>',
            );
        res.setHeader("Content-Type", types[extname(name)]);
        res.end(data);
        return;
      }
      if (
        req.method !== "POST" ||
        req.headers.origin !== "http://" + host ||
        req.headers["content-type"] !== "application/json"
      )
        throw new Problem(403, "Odrzucone źródło żądania.");
      const buffers = [];
      let size = 0;
      for await (const buf of req) {
        size += buf.length;
        if (size > 16384) throw new Problem(413, "Przekroczono limit.");
        buffers.push(buf);
      }
      let data;
      try {
        data = JSON.parse(Buffer.concat(buffers).toString());
        if (!data || typeof data !== "object") throw Error();
      } catch {
        throw new Problem(400, "Błędny JSON.");
      }
      if (route === "/api/trial") return reply(store.create(data));
      const sid = req.headers.cookie?.match(
        /(?:^|; *)na_session=([a-f0-9]{64})/,
      )?.[1];
      const now = Date.now();
      for (const [key, expiry] of sessions)
        if (expiry < now) sessions.delete(key);
      if (route === "/api/login") {
        tries = tries.filter((x) => x > now - 60000);
        if (tries.length >= 8) throw new Problem(429, "Poczekaj minutę.");
        if (
          typeof data.key !== "string" ||
          !/^[a-f0-9]{64}$/.test(data.key) ||
          !timingSafeEqual(Buffer.from(data.key), Buffer.from(secret))
        ) {
          tries.push(now);
          throw new Problem(401, "Błędny klucz.");
        }
        sessions.delete(sid);
        const cookie = random();
        sessions.set(cookie, now + 1800000);
        res.setHeader(
          "Set-Cookie",
          "na_session=" +
            cookie +
            "; HttpOnly; SameSite=Strict; Path=/api; Max-Age=1800",
        );
        return reply({ ok: true });
      }
      if (!sessions.has(sid)) throw new Problem(401, "Zaloguj się do panelu.");
      if (route === "/api/logout") {
        sessions.delete(sid);
        res.setHeader(
          "Set-Cookie",
          "na_session=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0",
        );
        return reply({ ok: true });
      }
      if (route === "/api/admin") return reply(store.snapshot());
      if (route === "/api/status") return reply(store.update(data));
      if (route === "/api/stock") return reply(store.adjust(data));
      throw new Problem(404, "Brak zasobu.");
    } catch (e) {
      res.statusCode = e instanceof Problem ? e.status : 500;
      reply({
        error: e instanceof Problem ? e.message : "Błąd serwera lokalnego.",
      });
    }
  });
  app.on("close", () => store.close());
  await new Promise((ok, fail) => {
    app.once("error", fail);
    app.listen(port, "127.0.0.1", ok);
  });
  return app;
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const folder = join(homedir(), ".natural-aromas-v9");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const key = join(folder, "admin.key");
  if (!existsSync(key))
    writeFileSync(key, random(), { mode: 0o600, flag: "wx" });
  const secret = readFileSync(key, "utf8").trim();
  if (!/^[a-f0-9]{64}$/.test(secret)) throw Error("Niepoprawny klucz lokalny");
  await start({ path: join(folder, "trial.sqlite"), secret });
  console.log(
    "Sklep http://127.0.0.1:4178/\nPanel http://127.0.0.1:4178/#admin\nPlik klucza lokalnego",
    key,
  );
}
