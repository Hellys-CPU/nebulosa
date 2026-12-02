# Nebulosa Studios · site

Site da Nebulosa Studios, o estúdio de jogos do grupo Plêiade. A página inteira é uma nebulosa (cores da Nebulosa da Lagoa, do Hubble) desenhada ao vivo em WebGL. A Nebi, a mascote, nasce no miolo dela na abertura e abre os olhos.

## O que tem

- **Abertura:** a nuvem do logo sobe do escuro, a estrela nasce de trás dela e brilha, o clarão se abre e vira a nebulosa, a Nebi se forma no miolo e abre os olhos, e o logo voa para o título. Roda uma vez por visita; qualquer toque ou tecla pula.
- **O céu:** o cursor mexe no gás; os olhos da Nebi seguem o cursor; clicar nela faz ela sorrir e o gás girar. Ao rolar, a câmera se afasta e um véu escurece o céu para o texto ficar legível.
- **O berçário:** nuvem, protoestrela e estrela, as fases de um jogo. O primeiro jogo está como protoestrela (Roblox, ainda sem nome).
- **Regras da casa:** só jogos originais, para todas as idades, Roblox primeiro.

Sem bibliotecas: HTML, CSS e JavaScript puros. O gás é desenhado em meia resolução para poupar a placa de vídeo. Respeita `prefers-reduced-motion` (sem abertura, céu parado). Sem WebGL, fica um degradê no lugar.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `MASTER.md` | Sistema visual (cores, fontes, espaço, movimento) |
| `public/index.html` | A página |
| `public/estilo.css` | Estilos, com os tokens do MASTER.md |
| `public/site.js` | Céu em WebGL, Nebi, abertura e berçário |
| `public/marca/favicon.svg` | Ícone (logo Estrela nascendo) |
| `marca/propostas.html` | As três propostas de logo da segunda rodada (fora do site publicado) |

## Rodar no computador

```bash
python -m http.server 5194 --directory public
```

Para rever a abertura: `http://localhost:5194/?abertura`.

## Publicar

No ar em **https://hellys-cpu.github.io/nebulosa/**. Cada `push` na `main` publica a pasta `public` no GitHub Pages pelo fluxo `.github/workflows/pages.yml`.

## Imagem de prévia

`public/og.png` (1200 × 630) é um print do próprio site, tirado com o Edge sem janela e com o site rodando na porta 5194:

```bash
msedge --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=9000 --use-angle=swiftshader --enable-unsafe-swiftshader --screenshot=public/og.png http://localhost:5194/
```

## Falta

- Link do grupo no Roblox e um contato, quando existirem.

## Cache do navegador

O GitHub Pages deixa o navegador guardar os arquivos por 10 minutos. Por isso o `index.html` chama `estilo.css?v=AAAAMMDD` e `site.js?v=AAAAMMDD`: a cada mudança nesses dois arquivos, troque a data do `?v=` para ninguém ficar com a versão velha.
