import { useEffect, useState } from 'react';

function Test({ title, description, status }) {
  const color = status.startsWith('OK') ? '#1a7f37' : status.startsWith('BLOCKED') ? '#b91c1c' : '#666';
  return (
    <section>
      <h2>{title}</h2>
      <p className="description">{description}</p>
      <p style={{ color, fontWeight: 600 }}>{status}</p>
    </section>
  );
}

export default function DemoPage({ mode }) {
  const [evalRes, setEvalRes]     = useState('running…');
  const [fetchRes, setFetchRes]   = useState('running…');
  const [scriptRes, setScriptRes] = useState('running…');
  const [imgRes, setImgRes]       = useState('waiting for load…');
  const [iframeRes, setIframeRes] = useState('waiting for load…');
  const [styleRes]                = useState('check the text below visually');

  useEffect(() => {
    // 1. eval — blocked by script-src without 'unsafe-eval'
    try {
      // eslint-disable-next-line no-eval
      const r = eval('2 + 2');
      setEvalRes('OK — eval ran, returned ' + r);
    } catch (e) {
      setEvalRes('BLOCKED — ' + e.message);
    }

    // 2. fetch to an external origin — blocked by connect-src 'self'
    fetch('https://api.github.com/zen')
      .then((r) => r.text())
      .then((t) => setFetchRes('OK — external fetch returned: "' + t.slice(0, 60) + '"'))
      .catch((e) => setFetchRes('BLOCKED — ' + e.message));

    // 3. Load a script from an external CDN dynamically — blocked by script-src 'self'
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js';
    s.onload  = () => setScriptRes('OK — external script (lodash) loaded: typeof _ = ' + typeof window._);
    s.onerror = () => setScriptRes('BLOCKED — external script refused by CSP');
    document.body.appendChild(s);
  }, []);

  return (
    <main>
      <p><a href="/">← back</a></p>
      <h1>Demo: {mode.title}</h1>
      <p>{mode.description}</p>

      <Test
        title="1. eval()"
        description="CSP blocks eval by default. Allowing it requires 'unsafe-eval'."
        status={evalRes}
      />

      <Test
        title="2. fetch to an external origin"
        description="Controlled by connect-src. With 'self' only, requests to other hosts fail."
        status={fetchRes}
      />

      <Test
        title="3. External CDN script (injected at runtime)"
        description="Controlled by script-src. Adding <script src='https://cdn…'> dynamically is blocked if the origin isn't on the allowlist."
        status={scriptRes}
      />

      <section>
        <h2>4. External image</h2>
        <p className="description">Controlled by img-src. With 'self' only, images from other hosts fail.</p>
        <img
          src="https://placehold.co/120x60"
          alt="external placeholder"
          onLoad={() => setImgRes('OK — external image loaded')}
          onError={() => setImgRes('BLOCKED — external image refused')}
        />
        <p style={{ fontWeight: 600 }}>{imgRes}</p>
      </section>

      <section>
        <h2>5. External iframe</h2>
        <p className="description">Controlled by frame-src (or default-src). With 'self' only, frames from other hosts fail.</p>
        <iframe
          title="external iframe"
          src="https://example.com"
          width="300"
          height="120"
          onLoad={() => setIframeRes('OK — external iframe loaded')}
          onError={() => setIframeRes('BLOCKED — external iframe refused')}
        />
        <p style={{ fontWeight: 600 }}>{iframeRes}</p>
      </section>

      <section>
        <h2>6. Inline style (style= attribute)</h2>
        <p className="description">
          The <code>style</code> attribute is controlled by <code>style-src-attr</code> / <code>style-src</code>. Without <code>'unsafe-inline'</code> it is blocked.
          If the red text below is NOT red, CSP blocked it.
        </p>
        <p style={{ color: 'red', fontWeight: 700 }}>This text should be red via inline style.</p>
        <p>{styleRes}</p>
      </section>
    </main>
  );
}
