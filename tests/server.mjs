import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".json":"application/json"};
http.createServer(async (req,res)=>{
  try {
    const pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const target = path.resolve(root, "." + pathname);
    if (target !== root && !target.startsWith(root + path.sep)) throw new Error("invalid path");
    const served = target === root ? path.join(root,"index.html") : target;
    const file = await readFile(served);
    res.writeHead(200,{"Content-Type":types[path.extname(served)]||"application/octet-stream","Cache-Control":"no-store"});
    res.end(file);
  } catch {
    res.writeHead(404,{"Content-Type":"text/plain"});res.end("Not found");
  }
}).listen(4173,"127.0.0.1");