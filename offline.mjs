import { build } from "vite";
import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync as ls,
} from "node:fs";
const { output } = await build({
  logLevel: "error",
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const pictures = Object.fromEntries(
  ls("public").map((f) => [
    f.slice(0, -5),
    "data:image/webp;base64," + read("public/" + f).toString("base64"),
  ]),
);
const css = output.find((x) => x.fileName.endsWith(".css")).source;
const js = output.find((x) => x.fileName.endsWith(".js")).code;
write(
  "Natural-Aromas.html",
  read("index.html", "utf8")
    .replace("</head>", () => "<style>" + css + "</style></head>")
    .replace(
      /<script.*?<\/script>/,
      () =>
        '<script type="module">window.pictures=' +
        JSON.stringify(pictures) +
        ";" +
        js.replaceAll("</script", "<\\/script") +
        "</script>",
    ),
);
