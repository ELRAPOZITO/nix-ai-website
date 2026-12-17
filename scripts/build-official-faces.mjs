/**
 * Sincroniza e compila os motores faciais oficiais do NIX e da Amber diretamente
 * a partir do repositório oficial (branch feature/microsoft-store-edition) para dist/face/,
 * reutilizando o procedimento de Face/build.mjs (stripTypeScriptTypes) sem recriar
 * geometrias, molas, delineado, Ambient Glow, mãozinha ou expressões.
 *
 * Licença preservada: GNU GPL-3.0 (NIX.AI / NIX Amber / Super-LOOI) e SIL OFL 1.1 (Fredoka).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const nixAmberRoot = resolve(process.env.NIX_AMBER_REPO ?? 'C:/Projects/NIX-Amber');
const refHtmlPath = resolve(
  process.env.NIX_AMBER_REF_HTML ??
  'c:/Users/foxne/Documents/Codex/2026-12-14/files-pasted-by-the-user-miss/outputs/NIX-Amber-Site.html'
);

const faceSrc = join(nixAmberRoot, 'apps', 'nix-code', 'Face');
const electronUiSrc = join(nixAmberRoot, 'apps', 'nix-code', 'Electron', 'ui');
const fontsSrc = join(nixAmberRoot, 'apps', 'nix-code', 'Desktop', 'Amber', 'Fonts');

const distDir = join(root, 'dist');
const faceOut = join(distDir, 'face');
const fontsOut = join(distDir, 'fonts');
const assetsOut = join(distDir, 'assets');

await mkdir(faceOut, { recursive: true });
await mkdir(fontsOut, { recursive: true });
await mkdir(assetsOut, { recursive: true });

// 1. Executa o Face/build.mjs oficial do aplicativo para transpilar Face/android/*.ts(x) -> *.mjs
const buildResult = spawnSync(process.execPath, [join(faceSrc, 'build.mjs'), faceOut], {
  cwd: faceSrc,
  stdio: 'inherit',
});
if (buildResult.status !== 0) {
  throw buildResult.error ?? new Error('Falha ao executar Face/build.mjs oficial.');
}

// 2. Copia integralmente os módulos oficiais da Amber (Electron/ui) sem modificar algoritmos
const electronModules = [
  'amber-expressions.mjs',
  'amber-art.mjs',
  'amber-face.mjs',
  'amber-hand.mjs',
  'amber-micro-ai.mjs',
];
for (const file of electronModules) {
  await copyFile(join(electronUiSrc, file), join(faceOut, file));
}

// 3. Copia ORIGEM.md e LICENSE (GPL-3.0)
await copyFile(join(faceSrc, 'ORIGEM.md'), join(faceOut, 'ORIGEM.md'));
await copyFile(join(nixAmberRoot, 'LICENSE'), join(root, 'LICENSE'));
await copyFile(join(nixAmberRoot, 'LICENSE'), join(distDir, 'LICENSE.txt'));

// 4. Copia fontes Fredoka e licença SIL OFL 1.1 oficiais
for (const fontFile of ['Fredoka-Regular.ttf', 'Fredoka-Light.ttf', 'Fredoka-Bold.ttf', 'OFL.txt']) {
  await copyFile(join(fontsSrc, fontFile), join(fontsOut, fontFile));
}

// 5. Extrai as prévias de tela de telefone do HTML de referência para arquivos locais (CSP img-src 'self')
try {
  const htmlText = await readFile(refHtmlPath, 'utf8');
  const extractImg = async (id, outName) => {
    const rx = new RegExp(`id="${id}"[^>]*src="data:image\\/png;base64,([^"]+)"`);
    const m = rx.exec(htmlText);
    if (!m) throw new Error(`Imagem #${id} não encontrada no HTML de referência.`);
    await writeFile(join(assetsOut, outName), Buffer.from(m[1], 'base64'));
  };
  await extractImg('nixScreen', 'nix-phone.png');
  await extractImg('amberScreen', 'amber-phone.png');
} catch (err) {
  console.warn('Aviso ao extrair imagens do HTML de referência:', err.message);
}

// 6. Registra origem exata (branch e commit) em dist/face/ORIGIN.json
let branch = 'feature/microsoft-store-edition';
let commit = 'unknown';
try {
  branch = execFileSync('git', ['-C', nixAmberRoot, 'rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
  commit = execFileSync('git', ['-C', nixAmberRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
} catch {}

await writeFile(
  join(faceOut, 'ORIGIN.json'),
  JSON.stringify({
    repository: 'https://github.com/ELRAPOZITO/NIX.AI-um-companheiro-para-seu-desktop',
    localSource: nixAmberRoot,
    branch,
    commit,
    androidMirrorOrigin: {
      branch: 'nix/1.20.0-cool-charm-v2',
      commit: '44ba10834149dbfa465e870ad017d32bfd5c1125',
    },
    license: 'GNU GPL-3.0',
    fontLicense: 'SIL Open Font License 1.1 (Fredoka)',
    electronModules,
    faceModules: [
      'activity-face.mjs',
      'face.mjs',
      'android/nix-contextual-expressions.mjs',
      'android/nix-inactivity-controller.mjs',
      'android/nix-kawaii-gesture.mjs',
      'android/nix-organic-face-physics.mjs',
      'android/nix-unified-face-identity.mjs',
      'android/ui/NixCoolHandDrawing.mjs',
      'android/ui/NixKawaiiDrawing.mjs',
      'android/ui/NixOrganicFace.mjs',
    ],
  }, null, 2) + '\n'
);

console.log(`Motores faciais oficiais compilados em ${faceOut} (${branch} @ ${commit.slice(0, 7)})`);
