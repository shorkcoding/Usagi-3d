import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
};
const port = Number(process.env.PORT || 5173);
createServer(async (request, response) => {
  try {
    const path =
      new URL(request.url, "http://127.0.0.1").pathname.slice(1) ||
      "index.html";
    if (
      path !== "index.html" &&
      !/^(assets|styles|src|vendor)\/[A-Za-z0-9_./-]+$/.test(path)
    )
      throw Error();
    if (path.includes("..") || !Object.hasOwn(mime, extname(path)))
      throw Error();
    const data = await readFile(resolve(root, path));
    response.writeHead(200, {
      "Content-Type": mime[extname(path)],
      "Cache-Control": "no-store",
    });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Usagi Studio · http://127.0.0.1:" + port),
);
