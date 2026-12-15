const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const script = import("../scripts/smoke-production.mjs");
const site = "https://site.example.invalid";
const html = `<script type="module" src="/assets/index-unit.js"></script><link href="/assets/vendor-unit.js" rel="modulepreload"><link rel="stylesheet" href="/assets/index-unit.css"><link rel="stylesheet" href="https://fonts.example.invalid/font.css">`;
const response = (type, length, status = 200) => ({ status, headers: new Headers({ "content-type": type, ...(length === undefined ? {} : { "content-length": length }) }) });

test("smoke verifies referenced root JS/preload/CSS MIME, excluding external font CSS", async () => {
  const { verifyEntrypointAssets } = await script;
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, method: options.method || "GET" });
    if (url === `${site}/`) return { ...response("text/html; charset=utf-8"), text: async () => html };
    assert.equal(options.method, "HEAD");
    return response(url.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript", "100");
  };
  assert.equal(await verifyEntrypointAssets(site, { fetchImpl }), "2 JS / 1 CSS headers verified");
  assert.equal(requests.length, 4);
  assert.ok(requests.every(request => request.url.startsWith(site)));
});

test("a missing JS/CSS/media asset returning SPA HTML 200 fails the smoke gate", async () => {
  const { verifyEntrypointAssets, verifyAssetHeaders } = await script;
  for (const badKind of [".js", ".css"]) {
    await assert.rejects(verifyEntrypointAssets(site, { fetchImpl: async url => {
      if (url === `${site}/`) return { ...response("text/html"), text: async () => html };
      return response(url.endsWith(badKind) ? "text/html" : url.endsWith(".css") ? "text/css" : "application/javascript", "100");
    } }), /SPA fallback is not an asset/);
  }
  await assert.rejects(verifyAssetHeaders(`${site}/assets/advertisement/1.mp4`, ["video/mp4"], { requireLength: true, fetchImpl: async () => response("text/html", "100") }), /SPA fallback is not an asset/);
});

test("the public preview uses the GrowPoint card with no duplicate or stale social tags", async () => {
  const { verifySocialPreview } = await script;
  const source = readFileSync(path.resolve(__dirname, "../src/index.html"), "utf8");
  const { defaultImage, siteUrl } = require("../src/lib/seo-data.json");
  assert.equal(new URL(defaultImage).origin, siteUrl);
  assert.match(new URL(defaultImage).pathname, /^\/assets\/social\/growpoint-[a-z-]+\.jpg$/);
  const jpeg = readFileSync(path.join(__dirname, "../public", new URL(defaultImage).pathname));
  assert.equal(jpeg.readUInt16BE(0), 0xffd8);
  const sof = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  assert.ok(sof > 0);
  assert.equal(jpeg.readUInt16BE(sof + 5), 630);
  assert.equal(jpeg.readUInt16BE(sof + 7), 1200);
  assert.match(source, /property="og:image:width" content="1200"/);
  assert.match(source, /property="og:image:height" content="630"/);
  for (const key of ["og:image:alt", "twitter:image:alt"]) {
    assert.ok(source.includes(`"${key}" content="GrowPoint`));
  }
  verifySocialPreview(source);
  assert.throws(() => verifySocialPreview(source.replace(defaultImage, "old.jpg")), /og:image/);
  assert.throws(() => verifySocialPreview(source.replace("twitter:image", "old:image")), /twitter:image/);
  assert.throws(() => verifySocialPreview(source + '<meta property="og:image" content="old.jpg">'), /duplicate/);
  assert.throws(() => verifySocialPreview(source.replace("ImageObject", "Unknown")), /structured/);
});

test("dashboard does not select old campaign assets and the preview requires positive Content-Length", async () => {
  const { verifyAssetHeaders } = await script;
  const source = readFileSync(path.resolve(__dirname, "../src/app/legacy/SiteAppLegacy.tsx"), "utf8");
  assert.doesNotMatch(source, /\/assets\/advertisement\//);
  for (const size of [undefined, "0", "-1", "oops"]) {
    await assert.rejects(verifyAssetHeaders(`${site}/card.jpg`, ["image/jpeg"], { requireLength: true, fetchImpl: async () => response("image/jpeg", size) }), /Content-Length/);
  }
});

test("entrypoint missing one required asset kind or HTTP errors do not pass", async () => {
  const { referencedEntrypointAssets, verifyAssetHeaders } = await script;
  assert.throws(() => referencedEntrypointAssets('<script src="/assets/index.js"></script>', site), /both local JS and CSS/);
  await assert.rejects(verifyAssetHeaders(`${site}/assets/index.js`, ["text/javascript"], { fetchImpl: async () => response("text/javascript", "100", 404) }), /expected HEAD 200/);
});
