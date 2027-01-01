import {pictures} from "../src/config/scenery.js";
import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { clips } from "../src/config/voices.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (name) => readFileSync(resolve(root, name), "utf8");
const base64 = (name) => readFileSync(resolve(root, name)).toString("base64");

// Chỉ lấy mô-đun nội bộ. Bản HTML cuối dùng được cả qua file://.
const modules = {
  name: "local-modules",
  setup(b) {
    b.onResolve({ filter: /.*/ }, (a) => {
      if (!a.path.startsWith("."))
        throw Error("Cần đường dẫn cục bộ: " + a.path);
      const path = posix.join(posix.dirname(a.importer), a.path);
      if (path.startsWith("..")) throw Error("Đường dẫn ngoài dự án");
      return { namespace: "studio", path };
    });
    b.onLoad({ namespace: "studio", filter: /.*/ }, (a) => ({
      contents: read(a.path),
    }));
  },
};
const result = await build({
  stdin: { contents: "import './src/main.js'" },
  plugins: [modules],
  format: "iife",
  bundle: true,
  write: false,
  minify: true,
  target: "es2021",
  legalComments: "inline",
});
const packed = {};
for (const name of [
  "models/usagi.glb",...pictures,
  ...Object.values(clips).map((c) => "audio/" + c.file),
]) {
  packed[name] = base64("assets/" + name);
}
let html = read("index.html")
  .replace(/<link\s+rel="preload"[^>]*>/g, "")
  .replaceAll(
    "assets/images/rabbit.svg",
    "data:image/svg+xml;base64," + base64("assets/images/rabbit.svg"),
  )
  .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (_, file) => {
    const css = read(file).replace(
      /url\(\s*['"]?(\.\.\/assets\/fonts\/[\w.-]+)['"]?\s*\)/g,
      (_, path) => {
        const font = posix.join(posix.dirname(file), path);
        return "url(data:font/woff2;base64," + base64(font) + ")";
      },
    );
    return (
      "<style>" +
      css.replace(
        /\.\.\/assets\/images\/looks\.webp/g,
        () => "data:image/webp;base64," + base64("assets/images/looks.webp"),
      ) +
      "</style>"
    );
  });
const licenses = ["Three-License.txt", "Nunito-License.txt"]
  .map((file) => read("licenses/" + file))
  .join("\n\n")
  .replaceAll("--", "- -");
const code = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const script = '<script type="module" src="src/main.js"></script>';
if (
  !html.includes(script) ||
  html.includes('rel="stylesheet"') ||
  html.includes("../assets/fonts/")
)
  throw Error("Kiểm tra lại đường dẫn trong index.html và CSS");
html = html.replace(
  script,
  () => `<!--\n${licenses}\n-->
<script id="packed-assets" type="application/json">${JSON.stringify(packed).replaceAll("<", "\\u003c")}</script>
<script>${code}</script>`,
);
mkdirSync(resolve(root, "dist"), { recursive: true });
writeFileSync(resolve(root, "dist/Usagi-Studio-v11.html"), html);
console.log("Đã tạo dist/Usagi-Studio-v11.html");
