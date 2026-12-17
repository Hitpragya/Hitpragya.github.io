import "./build.mjs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const types = {
  webm: "video/webm",
  mp4: "video/mp4",
  pdf: "application/pdf",
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  woff2: "font/woff2",
  jpg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  xml: "application/xml",
  png: "image/png",
};
createServer(async (req, res) => {
  let p = new URL(req.url, "http://localhost").pathname;
  if (p.endsWith("/")) p += "index.html";
  try {
    if (!/^\/[a-zA-Z0-9._/-]+$/.test(p) || p.includes("..")) throw Error();
    const file = await readFile("dist" + p);
    res.writeHead(200, {
      "Content-Type": types[p.split(".").pop()] || "text/plain",
    });
    res.end(file);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(4179, "127.0.0.1");
