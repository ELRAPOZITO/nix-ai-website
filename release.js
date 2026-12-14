const project = "ELRAPOZITO/NIX.AI-um-companheiro-para-seu-desktop";
const github = "https://github.com/" + project;
export const endpoint = "https://api.github.com/repos/" + project + "/releases/latest";

export const fallback = {
  version: "1.20.0",
  build: "58",
  date: "2026-12-10T07:24:58Z",
  editions: {
    npu: { name: "NIX-AI-1.20.0-NPU-arm64.apk", size: 697795175 },
    universal: { name: "NIX-AI-1.20.0-Universal-arm64.apk", size: 742343608 },
  },
};

export function editionUrl(release, edition) {
  return github + "/releases/download/v" + release.version + "/" + release.editions[edition].name;
}

export function notesUrl(release) {
  return github + "/releases/tag/v" + release.version;
}

export function parseRelease(data) {
  const match = typeof data?.tag_name === "string" && /^v(\d+\.\d+\.\d+)$/.exec(data.tag_name);
  if (!match || data.draft || data.prerelease || !Array.isArray(data.assets)) return null;
  const version = match[1];
  const editions = {};
  for (const [edition, suffix] of [["npu", "NPU"], ["universal", "Universal"]]) {
    const name = "NIX-AI-" + version + "-" + suffix + "-arm64.apk";
    const asset = data.assets.find((entry) => entry.name === name);
    if (!asset || !Number.isFinite(asset.size) || asset.size <= 0) return null;
    editions[edition] = { name, size: asset.size };
  }
  return {
    version,
    build: /\bbuild\s*[·#:=–-]?\s*`?(\d+)/i.exec(data.body || "")?.[1] || "",
    date: Number.isFinite(Date.parse(data.published_at)) ? data.published_at : null,
    editions,
  };
}

export async function refreshRelease(update) {
  const cacheKey = "nix-public-release-v1";
  const newer = (release) => release && release.version.localeCompare(fallback.version, "en", { numeric: true }) >= 0;
  try {
    const data = JSON.parse(localStorage.getItem(cacheKey));
    const release = parseRelease(data?.payload);
    if (newer(release)) {
      update(release);
      if (Date.now() - data.saved < 30 * 60 * 1000) return;
    }
  } catch {
    // Os links da página continuam disponíveis se o navegador bloquear o armazenamento.
  }
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(4500),
    });
    if (!response.ok) return;
    const payload = await response.json();
    const release = parseRelease(payload);
    if (!newer(release)) return;
    update(release);
    try { localStorage.setItem(cacheKey, JSON.stringify({ payload, saved: Date.now() })); } catch {}
  } catch {
    // Conexão indisponível ou limite da API. Preserva-se a versão estática ou em cache.
  }
}
