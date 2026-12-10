# Site oficial do NIX.AI

Página estática em inglês e português brasileiro. A edição exibida é a release pública mais recente que inclui os dois APKs assinados. A interface e o rosto partem do HTML aprovado por Maicon. O motor web usa a geometria SVG e as molas do HTML. As curvas do Cool Charm vêm da referência V2. A demonstração funciona no navegador e os modelos de IA rodam no aplicativo Android.

## Executar localmente

Na raiz do repositório, execute:

```sh
python3 -m http.server 4175 --bind 127.0.0.1 --directory dist
```

Abra [a prévia local](http://127.0.0.1:4175/). Sirva os arquivos por HTTP para carregar os módulos JavaScript.

## Personalizar

| Arquivo | O que contém |
| --- | --- |
| `dist/index.html` | Estrutura, botões, SVG principal, metadados e conteúdo inicial em inglês |
| `dist/style.css` | Paleta em `:root`, espaçamentos, contornos, comportamento em telas pequenas e movimento reduzido |
| `dist/site.js` | Traduções, seleção de idioma, botões e dados exibidos da release |
| `dist/face.js` | Molas, cronograma de piscadas, animação do rosto e controles de reprodução |
| `dist/accessories.js` e `dist/cool-geometry.js` | Movimento e curvas de mãos e óculos no Kawaii Studio |
| `dist/assets/` | Ícone, imagem de compartilhamento e galeria em WebP |

Ao trocar um texto, atualize as duas traduções em `dist/site.js`. Atualize também o conteúdo inicial em inglês quando estiver visível antes de o JavaScript carregar. Para adicionar uma imagem, use WebP em tamanho de exibição, indique suas dimensões e traduza o texto alternativo. Identifique capturas reais separadamente das artes promocionais.

## Downloads do aplicativo

O navegador consulta o endpoint público `releases/latest` do repositório oficial, com cache local de 30 minutos. Só usa releases completas com os dois nomes de APK reconhecidos. Se a API estiver temporariamente inacessível, mantém a última resposta válida ou os links presentes no HTML. Depois de uma publicação Android estável, revise os valores de fallback em `dist/release.js` e os links e metadados no HTML. Os APKs ficam no GitHub Releases.

## Publicar gratuitamente na Cloudflare Pages

1. No painel da Cloudflare, abra **Workers & Pages → Create application → Pages → Import an existing Git repository**.
2. Autorize o aplicativo GitHub da Cloudflare para **Only select repositories**, selecionando `ELRAPOZITO/nix-ai-website`.
3. Use `nix-ai` como nome do projeto, se o painel confirmar a disponibilidade. Escolha a branch `main`, preset **None** e diretório de saída `dist`. Deixe o comando de build vazio.
4. Use **Save and Deploy**. Confira o HTTPS e teste a página e os dois botões de download sem fazer login.
5. Se o endereço final for diferente, substitua o domínio nos metadados do `index.html`, no `sitemap.xml` e no `robots.txt` antes de conferir a nova implantação.

[Guia oficial da integração com Git](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Limites da Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/)

## Migrar para outro host estático

Publique a pasta `dist` como raiz estática. No GitHub Pages, publique seu conteúdo por uma branch `gh-pages` ou envie a pasta como artefato de um workflow Pages. Os caminhos relativos funcionam em subdiretórios. O arquivo `_headers` é específico da Cloudflare e pode ser adaptado às regras do host. Ajuste o domínio usado no SEO depois da migração.

O aplicativo e sua licença estão no [repositório oficial do NIX.AI](https://github.com/ELRAPOZITO/NIX.AI-um-companheiro-para-seu-desktop).
