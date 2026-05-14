# Estudo de Content Security Policy (CSP)

Projeto didático em **React + Vite + Express** para entender o que é, para que serve e como funciona o **Content Security Policy**.

## O que é CSP?

CSP é um mecanismo de segurança que o navegador aplica em uma página web a partir de um cabeçalho HTTP (ou meta tag) enviado pelo servidor. Ele declara **quais origens de conteúdo o navegador pode carregar e executar** naquela página — scripts, estilos, imagens, fontes, frames, fetch, etc.

O objetivo principal é **mitigar ataques de injeção de código**, especialmente **Cross-Site Scripting (XSS)**. Mesmo que um atacante consiga injetar um `<script>` malicioso na página (por exemplo, via um campo de comentário mal sanitizado), o navegador vai recusar a executar esse script se ele violar a política.

## Para que serve?

- **Defesa em profundidade contra XSS.** Se o filtro de entrada falhar, o CSP ainda impede o script malicioso de rodar.
- **Bloquear exfiltração de dados.** Impede que um script comprometido envie dados para um servidor controlado por um atacante.
- **Controlar inclusão de recursos externos.** Evita que CDNs comprometidas ou domínios não autorizados injetem código.
- **Proteger contra clickjacking** (via `frame-ancestors`).
- **Impor HTTPS** (via `upgrade-insecure-requests` e `block-all-mixed-content`).

## Como funciona

O servidor envia um cabeçalho HTTP, por exemplo:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; img-src 'self' data:
```

O navegador lê esse cabeçalho **antes de renderizar** a página e aplica as regras:
- `default-src 'self'` → conteúdo (scripts, estilos, imagens…) só pode vir da mesma origem.
- `script-src 'self'` → scripts só da mesma origem; nada inline, nada de `eval`.
- `img-src 'self' data:` → imagens da mesma origem **e** data URIs.

Qualquer recurso que violar a política é **bloqueado** e uma mensagem aparece no console do navegador.

> ⚠️ **Importante para SPAs:** o CSP vem no header da resposta HTTP da página HTML inicial. Em uma SPA com client-side routing, ele **não muda quando o usuário navega entre rotas** — segue a política da resposta inicial. Por isso este projeto usa `<a href>` (com reload completo) em vez de `react-router`: cada rota tem seu próprio header CSP.

## Fundamentos: principais diretivas

| Diretiva           | Controla                                                                  |
|--------------------|---------------------------------------------------------------------------|
| `default-src`      | Fallback para qualquer `*-src` que não seja especificado                  |
| `script-src`       | Origem de scripts JavaScript                                              |
| `style-src`        | Origem de CSS                                                             |
| `img-src`          | Origem de imagens                                                         |
| `font-src`         | Origem de fontes                                                          |
| `connect-src`      | Destinos permitidos para `fetch`, `XHR`, `WebSocket`                      |
| `frame-src`        | Origem permitida em `<iframe>`                                            |
| `frame-ancestors`  | Quem pode embedar **esta** página em um frame (protege contra clickjacking)|
| `object-src`       | Plugins (`<object>`, `<embed>`); recomenda-se `'none'`                    |
| `base-uri`         | Valores permitidos para `<base href>`                                     |
| `form-action`      | Destinos permitidos para envio de formulários                             |
| `report-uri` / `report-to` | Endpoint para receber relatórios de violação                       |

### Valores comuns das origens

- `'self'` → mesma origem (protocolo + host + porta) da página.
- `'none'` → nada é permitido.
- `'unsafe-inline'` → permite `<script>...</script>` e `onclick=`. **Evite.**
- `'unsafe-eval'` → permite `eval`, `Function()`. **Evite.**
- `https://exemplo.com` → permite recursos vindos desse host.
- `data:` → permite URIs no formato `data:` (úteis para ícones pequenos).
- `'nonce-<valor>'` → permite tags marcadas com `nonce="<valor>"` igual ao da política. O nonce deve ser único por requisição.
- `'sha256-<hash>'` → permite scripts inline cujo conteúdo bata exatamente com o hash declarado.

## Como rodar

```bash
npm install
npm start          # roda o build do Vite e sobe o Express na porta 3000
```

Depois acesse [http://localhost:3000](http://localhost:3000) **com o DevTools do navegador aberto** (aba Console).

Outros scripts úteis:
- `npm run dev` — Vite em modo dev com HMR (sem CSP — o Vite serve direto)
- `npm run build` — apenas gera o build em `dist/`
- `npm run serve` — sobe o Express sem refazer build

## O que comparar

Há três rotas servindo o mesmo bundle React com headers diferentes:

| Rota           | Header                                       | Comportamento                                              |
|----------------|----------------------------------------------|------------------------------------------------------------|
| `/sem-csp`     | nenhum                                       | Tudo executa, inclusive `eval`, fetch externo, CDN externa. |
| `/com-csp`     | `Content-Security-Policy`                    | Bloqueia `eval`, scripts/imagens/iframes externos, fetch externo. |
| `/report-only` | `Content-Security-Policy-Report-Only`        | Não bloqueia nada, mas reporta no console o que **seria** bloqueado. Útil para testar uma política antes de ativá-la. |

A página `DemoPage.jsx` executa 6 testes: `eval`, `fetch` externo, script de CDN injetado em runtime, imagem externa, iframe externo e atributo `style` inline. Em `/sem-csp` todos passam; em `/com-csp` quase tudo falha — abra o DevTools para ver as mensagens de violação.

## Estrutura do projeto

```
.
├── server.js              Express: serve dist/index.html com headers CSP por rota
├── vite.config.js         configuração do Vite com plugin React
├── index.html             root HTML do Vite (carrega src/main.jsx)
├── src/
│   ├── main.jsx           bootstrap React
│   ├── App.jsx            roteia por window.location.pathname (full reload)
│   ├── HomePage.jsx       índice com links pras 3 demos
│   ├── DemoPage.jsx       executa os 6 testes
│   └── style.css
└── dist/                  saída do build (gerado por npm run build)
```

## Conclusões para levar pro mundo real

1. **CSP é defesa em profundidade**, não substitui sanitização de entrada nem `httpOnly`/`Secure` em cookies.
2. **Comece com `Report-Only`** em produção para descobrir o que sua aplicação realmente carrega antes de ativar bloqueio.
3. **Evite `'unsafe-inline'` e `'unsafe-eval'`** — eles praticamente anulam a proteção contra XSS. Prefira nonces ou hashes.
4. Frameworks modernos (React, Vue, Angular) já evitam inline naturalmente, o que torna CSP estrito mais viável. **Atenção:** o atributo `style={{...}}` do React vira `style="..."` no DOM, então é inline e precisa de `'unsafe-inline'` em `style-src` ou um hash/nonce. Para CSP estrito, prefira CSS em arquivos `.css`.
5. CSP é configurado **no servidor** (cabeçalho HTTP), não no front-end. Meta tag funciona mas é mais limitada.
6. Em SPAs, o CSP vem da resposta HTML inicial e **não muda em navegação client-side** — defina a política para acomodar todas as rotas da aplicação.
