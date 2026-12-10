import assert from "node:assert/strict";
import test from "node:test";
import { mountFace } from "../dist/face.js";
import { editionUrl, fallback, parseRelease, refreshRelease } from "../dist/release.js";

function release(version = "1.20.2") {
  return {
    tag_name: "v" + version,
    published_at: "2026-12-10T07:24:58Z",
    body: "Public beta · build 61",
    assets: ["NPU", "Universal"].map((edition) => ({
      name: "NIX-AI-" + version + "-" + edition + "-arm64.apk", size: 740_000_000,
    })),
  };
}

test("aceita os dois APKs de uma release pública e monta links oficiais", () => {
  const parsed = parseRelease(release());
  assert.equal(parsed.build, "61");
  assert.match(editionUrl(parsed, "universal"), /\/v1\.20\.2\/NIX-AI-1\.20\.2-Universal-arm64\.apk$/);
  assert.equal(parseRelease({ ...release(), prerelease: true }), null);
  assert.equal(parseRelease({ ...release(), assets: [] }), null);
  assert.equal(parseRelease({ ...release(), tag_name: "v1.20.2-cool-charm-v2" }), null);
});

test("busca a release pública, usa cache válido e mantém fallback em falhas", async (t) => {
  const cache = new Map();
  t.mock.method(globalThis, "fetch", async () => ({ ok: true, json: async () => release() }));
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key) => cache.get(key), setItem: (key, value) => cache.set(key, value),
  } });
  t.after(() => {
    if (originalStorage) Object.defineProperty(globalThis, "localStorage", originalStorage);
    else delete globalThis.localStorage;
  });
  let rendered = fallback;
  const update = (value) => { rendered = value; };
  await refreshRelease(update);
  assert.equal(rendered.version, "1.20.2");
  assert.equal(globalThis.fetch.mock.callCount(), 1);
  await refreshRelease(update);
  assert.equal(globalThis.fetch.mock.callCount(), 1);

  cache.clear();
  rendered = fallback;
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: false, status: 403 }));
  await refreshRelease(update);
  assert.equal(rendered, fallback);
  globalThis.fetch.mock.mockImplementation(async () => { throw new Error("offline"); });
  await refreshRelease(update);
  assert.equal(rendered, fallback);
  globalThis.fetch.mock.mockImplementation(async () => ({ ok: true, json: async () => release("1.19.0") }));
  await refreshRelease(update);
  assert.equal(rendered, fallback);
});

test("movimento reduzido apresenta e encerra a piscadinha sem agendar quadros", (t) => {
  class Element {
    attributes = new Map();
    elements = new Map();
    setAttribute(name, value) { this.attributes.set(name, value); }
    removeAttribute(name) { this.attributes.delete(name); }
    querySelector(name) {
      if (!this.elements.has(name)) this.elements.set(name, new Element());
      return this.elements.get(name);
    }
  }
  const container = new Element();
  const capture = {
    document: {
      hidden: false,
      getElementById: (id) => container.querySelector(id),
      querySelector: (selector) => container.querySelector(selector),
      addEventListener() {},
    },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; }
      observe(target) { this.callback([{ target, isIntersecting: true }]); }
    },
    requestAnimationFrame: () => assert.fail("movimento reduzido não deve agendar quadros"),
    matchMedia: () => ({ matches: true, addEventListener() {} }),
  };
  const saved = new Map();
  for (const [key, value] of Object.entries(capture)) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { value, configurable: true });
  }
  t.after(() => {
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  });
  const face = mountFace(() => {});
  face.play("wink", true);
  assert.equal(container.querySelector("rightEye").attributes.get("height"), 17);
  assert.equal(container.querySelector("stars").attributes.get("opacity"), 1);
  face.reset();
  assert.equal(container.querySelector("rightEye").attributes.get("height"), 100);
  assert.equal(container.querySelector("stars").attributes.get("opacity"), 0);
});
