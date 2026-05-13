# Estudo de Content Security Policy (CSP)

Projeto didático para entender o que é, para que serve e como funciona o **Content Security Policy**.

## O que é CSP?

CSP é um mecanismo de segurança que o navegador aplica em uma página web a partir de um cabeçalho HTTP (ou meta tag) enviado pelo servidor. Ele declara **quais origens de conteúdo o navegador pode carregar e executar** naquela página — scripts, estilos, imagens, fontes, frames, etc.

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

## Como rodar este projeto

```bash
npm install
npm start
```

Depois acesse [http://localhost:3000](http://localhost:3000) **com o DevTools do navegador aberto** (aba Console).

## O que comparar

Há três rotas servindo a mesma página de demonstração:

| Rota           | Header                                       | Comportamento                                              |
|----------------|----------------------------------------------|------------------------------------------------------------|
| `/sem-csp`     | nenhum                                       | Tudo executa, inclusive scripts inline, `eval` e CDNs externas. |
| `/com-csp`     | `Content-Security-Policy`                    | Bloqueia inline scripts, `eval`, scripts e imagens externos.    |
| `/report-only` | `Content-Security-Policy-Report-Only`        | Não bloqueia nada, mas reporta no console o que **seria** bloqueado. Útil para testar uma política antes de ativá-la. |

A página `demo.html` tenta 6 coisas: script da própria origem, script inline, handler `onclick`, `eval`, script de CDN externa e imagem externa. Em `/sem-csp` todos funcionam; em `/com-csp` quase tudo é bloqueado.

## Conclusões para levar pro mundo real

1. **CSP é defesa em profundidade**, não substitui sanitização de entrada nem `httpOnly`/`Secure` em cookies.
2. **Comece com `Report-Only`** em produção para descobrir o que sua aplicação realmente carrega antes de ativar bloqueio.
3. **Evite `'unsafe-inline'` e `'unsafe-eval'`** — eles praticamente anulam a proteção contra XSS. Prefira nonces ou hashes.
4. Frameworks modernos (React, Vue, Angular) já evitam inline naturalmente, o que torna CSP estrito mais viável.
5. CSP é configurado **no servidor** (cabeçalho HTTP), não no front-end. Meta tag funciona mas é mais limitada.
