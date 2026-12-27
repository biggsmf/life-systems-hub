import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
const sw = await readFile(new URL("../service-worker.js", import.meta.url), "utf8");
const manifest = JSON.parse(await readFile(new URL("../manifest.webmanifest", import.meta.url), "utf8"));

test("PWA document has mobile viewport and local application assets", () => {
  assert.match(html, /name="viewport"/);
  assert.match(html, /\.\/app\.js/);
  assert.match(html, /\.\/styles\.css/);
  assert.match(html, /rel="manifest"/);
});
test("academy defines exactly twenty lesson records", () => {
  const match = app.match(/const lessons = \[([\s\S]*?)\n\];/);
  assert.ok(match, "lesson catalogue exists");
  assert.equal((match[1].match(/^\["/gm) || []).length, 20);
});
test("core local-first workflows are present", () => {
  for (const feature of ["indexedDB.open", "localStorage", "exportData", "importData", "measurementForm", "projectForm", "mapForm", "reviewForm"]) {
    assert.ok(app.includes(feature), `missing core feature: ${feature}`);
  }
});
test("service worker caches the application shell and handles offline navigation", () => {
  assert.match(sw, /caches\.open\(CACHE\)/);
  assert.match(sw, /self\.addEventListener\("fetch"/);
  assert.match(sw, /caches\.match\("\.\/index\.html"\)/);
});
test("manifest is installable and names the application", () => {
  assert.equal(manifest.name, "LIFE SYSTEMS");
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.length > 0);
});
test("app styling does not depend on third-party font downloads", () => {
  assert.doesNotMatch(css, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
});

test("capstone protocol persists the four required systems questions", () => {
  for (const field of ["stock", "loop", "delay", "leverage", "evidence", "reviewDate"]) {
    assert.ok(app.includes('name="' + field + '"'), `missing protocol field: ${field}`);
  }
  assert.ok(app.includes("state.protocol="));
});
test("import validation and modal/menu interactions have defensive checks", () => {
  assert.ok(app.includes('e.target!==el'), "modal closes only when backdrop itself is clicked");
  assert.ok(app.includes('Array.isArray(data[k])'), "backup arrays are validated");
  assert.equal((app.match(/addEventListener\("click",\(\)=>\$\("#sidebar"\)\.classList\.toggle\("open"\)\)/g)||[]).length, 0);
});
test("CSP blocks remote scripts, fonts, and arbitrary connections", () => {
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /connect-src 'self'/);
});

test("systems map renders connected variables in an interactive SVG", () => {
  assert.ok(app.includes("<svg viewBox"));
  assert.ok(app.includes("data-map-node"));
  assert.ok(app.includes("marker-end"));
});
