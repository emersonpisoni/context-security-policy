# Content Security Policy (CSP) Study

A hands-on **React + Vite + Express** project to understand what CSP is, what it's for, and how it works.

## What is CSP?

CSP is a security mechanism the browser applies to a web page based on an HTTP header (or meta tag) sent by the server. It declares **which content origins the browser is allowed to load and execute** on that page — scripts, styles, images, fonts, frames, fetch, etc.

The main goal is to **mitigate code injection attacks**, especially **Cross-Site Scripting (XSS)**. Even if an attacker manages to inject a malicious `<script>` into the page (for instance, via a poorly sanitized comment field), the browser will refuse to execute it if it violates the policy.

## What is it for?

- **Defense in depth against XSS.** If input sanitization fails, CSP still prevents the malicious script from running.
- **Block data exfiltration.** Stops a compromised script from sending data to an attacker-controlled server.
- **Control external resource inclusion.** Prevents compromised CDNs or unauthorized domains from injecting code.
- **Protect against clickjacking** (via `frame-ancestors`).
- **Enforce HTTPS** (via `upgrade-insecure-requests` and `block-all-mixed-content`).

## How it works

The server sends an HTTP header, for example:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; img-src 'self' data:
```

The browser reads this header **before rendering** the page and enforces the rules:
- `default-src 'self'` → content (scripts, styles, images…) may only come from the same origin.
- `script-src 'self'` → scripts only from the same origin; no inline, no `eval`.
- `img-src 'self' data:` → images from the same origin **and** data URIs.

Any resource that violates the policy is **blocked** and a message is printed to the browser console.

> ⚠️ **Important for SPAs:** CSP lives in the HTTP response header of the initial HTML page. In a SPA with client-side routing, it **does not change as the user navigates between routes** — it remains the policy from the initial response. That's why this project uses `<a href>` (with a full reload) instead of `react-router`: each route has its own CSP header.

## Fundamentals: main directives

| Directive          | Controls                                                                  |
|--------------------|---------------------------------------------------------------------------|
| `default-src`      | Fallback for any `*-src` not explicitly set                               |
| `script-src`       | Origin of JavaScript scripts                                              |
| `style-src`        | Origin of CSS                                                             |
| `img-src`          | Origin of images                                                          |
| `font-src`         | Origin of fonts                                                           |
| `connect-src`      | Allowed targets for `fetch`, `XHR`, `WebSocket`                           |
| `frame-src`        | Allowed origin inside `<iframe>`                                          |
| `frame-ancestors`  | Who can embed **this** page in a frame (clickjacking protection)          |
| `object-src`       | Plugins (`<object>`, `<embed>`); `'none'` is recommended                  |
| `base-uri`         | Allowed values for `<base href>`                                          |
| `form-action`      | Allowed form submission targets                                           |
| `report-uri` / `report-to` | Endpoint to receive violation reports                             |

### Common source values

- `'self'` → same origin (protocol + host + port) as the page.
- `'none'` → nothing is allowed.
- `'unsafe-inline'` → allows `<script>...</script>` and `onclick=`. **Avoid.**
- `'unsafe-eval'` → allows `eval`, `Function()`. **Avoid.**
- `https://example.com` → allows resources from that host.
- `data:` → allows `data:` URIs (useful for small icons).
- `'nonce-<value>'` → allows tags marked with `nonce="<value>"` matching the one in the policy. The nonce must be unique per request.
- `'sha256-<hash>'` → allows inline scripts whose contents match the declared hash exactly.

## How to run

```bash
npm install
npm start          # runs the Vite build and starts Express on port 3000
```

Then open [http://localhost:3000](http://localhost:3000) **with the browser DevTools open** (Console tab).

Other useful scripts:
- `npm run dev` — Vite in dev mode with HMR (no CSP — Vite serves directly)
- `npm run build` — only generates the build into `dist/`
- `npm run serve` — starts Express without rebuilding

## What to compare

There are three routes serving the same React bundle with different headers:

| Route          | Header                                       | Behavior                                                   |
|----------------|----------------------------------------------|------------------------------------------------------------|
| `/no-csp`      | none                                         | Everything runs, including `eval`, external fetch, external CDNs. |
| `/with-csp`    | `Content-Security-Policy`                    | Blocks `eval`, external scripts/images/iframes, external fetch.  |
| `/report-only` | `Content-Security-Policy-Report-Only`        | Nothing is blocked, but the console logs what **would** be blocked. Useful to test a policy before enforcing it. |

`DemoPage.jsx` runs 6 tests: `eval`, external `fetch`, runtime-injected CDN script, external image, external iframe, and inline `style` attribute. In `/no-csp` they all pass; in `/with-csp` most fail — open DevTools to see the violation messages.

## Project structure

```
.
├── server.js              Express: serves dist/index.html with per-route CSP headers
├── vite.config.js         Vite config with the React plugin
├── index.html             Vite root HTML (loads src/main.jsx)
├── src/
│   ├── main.jsx           React bootstrap
│   ├── App.jsx            routes by window.location.pathname (full reload)
│   ├── HomePage.jsx       index with links to the 3 demos
│   ├── DemoPage.jsx       runs the 6 tests
│   └── style.css
└── dist/                  build output (generated by npm run build)
```

## Takeaways for the real world

1. **CSP is defense in depth**, not a replacement for input sanitization or `httpOnly`/`Secure` on cookies.
2. **Start with `Report-Only`** in production to discover what your app actually loads before enforcing the policy.
3. **Avoid `'unsafe-inline'` and `'unsafe-eval'`** — they basically void XSS protection. Prefer nonces or hashes.
4. Modern frameworks (React, Vue, Angular) avoid inline by default, which makes strict CSP more viable. **Watch out:** React's `style={{...}}` becomes a `style="..."` attribute in the DOM, so it's inline and needs `'unsafe-inline'` in `style-src` or a hash/nonce. For strict CSP, prefer CSS in `.css` files.
5. CSP is configured **on the server** (HTTP header), not on the front-end. The meta tag works but is more limited.
6. In SPAs, CSP comes from the initial HTML response and **does not change on client-side navigation** — design the policy to accommodate all routes of the app.
