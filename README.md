# Site oficial do NIX & Amber (V2 — Motores Faciais Oficiais)

Site estático bilíngue (PT-BR / EN) compatível com Cloudflare Pages e GitHub Pages (`dist/`), combinando a direção artística e experiência cinematográfica do `NIX-Amber-Site.html` com os **motores faciais oficiais** dos aplicativos NIX e NIX Amber (`feature/microsoft-store-edition`).

## Executar localmente

Na raiz do repositório, execute:

```sh
python -m http.server 4175 --bind 127.0.0.1 --directory dist
```

Abra [a prévia local](http://127.0.0.1:4175/). Sirva por HTTP local para carregar os módulos ES (`dist/face/*.mjs` e `dist/js/*.mjs`).

## Arquitetura

| Caminho | Descrição |
| --- | --- |
| `dist/index.html` | Estrutura completa das 10 seções (Início, Dupla, Expression Studio, IA Local, NIX Code, Privacidade, Downloads, FAQ, Comunidade e Política de Privacidade) |
| `dist/style.css` | Direção artística do `NIX-Amber-Site.html`, fontes Fredoka locais e responsividade mobile/desktop |
| `dist/face/` | Módulos oficiais compilados diretamente de `NIX.AI-um-companheiro-para-seu-desktop` (`amber-expressions.mjs`, `amber-art.mjs`, `amber-hand.mjs`, `amber-micro-ai.mjs`, `activity-face.mjs` e `android/NixOrganicFace.mjs`) + `web-face-adapter.mjs` e `catalog.mjs` |
| `dist/js/` | Camada visual separada do site: `scenery.mjs`, `audio.mjs`, `hero.mjs`, `studio.mjs` e `site.mjs` |
| `dist/release.js` | Consulta `releases/latest` no GitHub (com cache de 30 minutos e fallback verificado v1.20.0) |
| `dist/fonts/` | Fontes Fredoka (`Regular`, `Light`, `Bold`) e licença SIL OFL 1.1 (`OFL.txt`) |
| `dist/privacy/` | Política de Privacidade oficial bilíngue (PT-BR / EN-US) |
| `scripts/build-official-faces.mjs` | Reexecuta o `Face/build.mjs` oficial (`stripTypeScriptTypes`) e sincroniza os módulos oficiais para `dist/face/` |
| `tests/site.test.mjs` | Testes automatizados (`node --test`) cobrindo releases, motores oficiais, regra da mãozinha, Micro-IA, CSP e licenças |

## Sincronizar motores faciais oficiais

Com o repositório oficial local em `C:\Projects\NIX-Amber` (ou informe `NIX_AMBER_REPO`):

```sh
node scripts/build-official-faces.mjs
node --test
```

## Publicação estática (Cloudflare Pages / GitHub Pages)

Publique a pasta `dist` como diretório de saída estático (sem comando de build necessário em produção). O arquivo `dist/_headers` aplica CSP estrita (`default-src 'self'`).

## Licenças

- Código-fonte do site e motores faciais reaproveitados: **GNU GPL-3.0** ([`LICENSE`](./LICENSE) / [`dist/LICENSE.txt`](./dist/LICENSE.txt)), preservando atribuição ao NIX.AI / NIX Amber e Super-LOOI.
- Tipografia Fredoka: **SIL Open Font License 1.1** ([`dist/fonts/OFL.txt`](./dist/fonts/OFL.txt)).
