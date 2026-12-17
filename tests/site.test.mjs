import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";
import { editionUrl, fallback, parseRelease, refreshRelease } from "../dist/release.js";
import { amberExpressionIds, amberReactionIds, createAmberExpressionPlayer } from "../dist/face/amber-expressions.mjs";
import { classifyMicroReaction, MICRO_REACTION_IDS } from "../dist/face/amber-micro-ai.mjs";
import { NixOrganicFaceEngine, resolveOrganicFacePalette } from "../dist/face/android/nix-organic-face-physics.mjs";
import { UNIFIED_FACE_GEOMETRY } from "../dist/face/android/nix-unified-face-identity.mjs";
import { ALL_STUDIO_CARDS, OFFICIAL_EXPRESSION_CARDS, OFFICIAL_REACTION_CARDS } from "../dist/face/catalog.mjs";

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

test("motores faciais oficiais preservam todas as expressões, reações e regra da mãozinha", () => {
  assert.equal(amberExpressionIds.length, 10);
  assert.equal(amberReactionIds.length, 14);
  assert.deepEqual([...amberReactionIds], [...MICRO_REACTION_IDS]);

  // Instâncias totalmente independentes (sem estado compartilhado)
  const nixPlayer = createAmberExpressionPlayer();
  const amberPlayer = createAmberExpressionPlayer();
  nixPlayer.setExpression("happy");
  amberPlayer.setExpression("wink");

  const nixHappy = nixPlayer.advance(0, true);
  const amberWink = amberPlayer.advance(0, true);
  assert.equal(nixHappy.id, "happy");
  assert.equal(amberWink.id, "wink");
  assert.equal(nixHappy.hand, 0, "happy não deve exibir mãozinha");
  assert.equal(amberWink.hand, 1, "wink deve exibir mãozinha oficial");

  // Regra estrita da Seção 10: feliz, risada e tímida não usam mãozinha
  for (const noHandId of ["happy", "laughing", "shy"]) {
    amberPlayer.setExpression(noHandId);
    const frame = amberPlayer.advance(0, true);
    assert.equal(frame.hand, 0, `${noHandId} não pode exibir mãozinha`);
  }

  // Reduced motion mantém pose estática sem piscar nem flutuar
  amberPlayer.setExpression("neutral");
  const reduced = amberPlayer.advance(0.1, true);
  assert.equal(reduced.blink, 1);
  assert.equal(reduced.rise, 0);
});

test("Organic Face Engine oficial preserva proporções 58x90, Thinking 3.0 e Sleeping Mode", () => {
  assert.equal(UNIFIED_FACE_GEOMETRY.eyeWidth, 58);
  assert.equal(UNIFIED_FACE_GEOMETRY.eyeHeight, 90);
  assert.equal(UNIFIED_FACE_GEOMETRY.eyeCenterDistance, 102);
  assert.equal(resolveOrganicFacePalette().gradStart, "#FFF8DB");

  const engine = new NixOrganicFaceEngine({ sleepModeEnabled: false });
  engine.setAgentState("local_thinking");
  for (let i = 0; i < 90; i++) engine.step(1 / 60);
  const thinking = engine.step(0);
  assert.ok(thinking.tongue.out > 0.5);
  assert.ok(thinking.dotsOpacity > 0.8);

  engine.setAgentState("idle");
  engine.setSleepPreviewPhase("sleeping");
  for (let i = 0; i < 60; i++) engine.step(1 / 60);
  assert.equal(engine.getSnapshot().sleepPhase, "sleeping");
});

test("Micro-IA embutida classifica reações localmente e catálogo reflete apenas IDs oficiais", () => {
  const bug = classifyMicroReaction({ text: "Deu erro crítico e bug", mode: "amber" });
  assert.equal(bug?.id, "bug_dizzy");
  const heavy = classifyMicroReaction({ text: "Arquivo gigante de 120 GB", mode: "ai" });
  assert.equal(heavy?.id, "scared_heavy");
  assert.equal(OFFICIAL_EXPRESSION_CARDS.length, 10);
  assert.equal(OFFICIAL_REACTION_CARDS.length, 14);
  assert.ok(ALL_STUDIO_CARDS.length >= 30);
});

test("dist/index.html respeita CSP estrita (sem scripts ou handlers inline), inclui link oficial da Microsoft Store e preserva licenças", async () => {
  const html = await fs.readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /\sonclick\s*=/i, "HTML não deve ter handlers inline bloqueados pela CSP");
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, "HTML não deve conter <script> inline");
  assert.match(html, /https:\/\/apps\.microsoft\.com\/detail\/9nkkg6bsmd4k/, "Deve conter o link oficial verificado da Microsoft Store");
  const gpl = await fs.readFile(new URL("../dist/LICENSE.txt", import.meta.url), "utf8");
  assert.match(gpl, /GNU GENERAL PUBLIC LICENSE/);
  const ofl = await fs.readFile(new URL("../dist/fonts/OFL.txt", import.meta.url), "utf8");
  assert.match(ofl, /SIL OPEN FONT LICENSE/);
  assert.match(html, /id="assistentes"[^>]*data-who="amber"/, "Conheça a dupla deve abrir na Amber por padrão");
  assert.match(html, /id="duo-phone-canvas-amber"/, "Deve renderizar a Amber com motor facial oficial no aparelho interativo");
  assert.match(html, /id="duo-phone-canvas-nix"/, "Deve renderizar o NIX com motor facial oficial no aparelho interativo");
  assert.match(html, /data-tint="#f384ac"[^>]*aria-pressed="true"/, "Fundo translúcido padrão deve iniciar na cor rosa");
});
