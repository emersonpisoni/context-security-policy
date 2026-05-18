export default function HomePage() {
  return (
    <main>
      <h1>Content Security Policy Study</h1>
      <p>
        Open each route with the <strong>browser DevTools open (Console tab)</strong>{' '}
        and compare which resources execute and which are blocked.
      </p>

      <section>
        <h2>Resource loading tests</h2>
        <p className="description">
          Each route runs the same 6 tests (eval, external fetch, external script,
          external image, external iframe, inline style) under a different policy.
        </p>
        <ul>
          <li><a href="/no-csp">/no-csp</a> — no CSP, everything executes</li>
          <li><a href="/with-csp">/with-csp</a> — strict CSP, dangerous content is blocked</li>
          <li><a href="/report-only">/report-only</a> — report-only mode: violations are logged but not blocked</li>
        </ul>
      </section>

      <section>
        <h2>Practical XSS attack demo</h2>
        <p className="description">
          A comment system that renders user input as raw HTML — the classic XSS bug.
          See an attack steal a cookie with no CSP, and the same attack blocked when CSP is on.
        </p>
        <ul>
          <li><a href="/xss-no-csp">/xss-no-csp</a> — XSS attack succeeds</li>
          <li><a href="/xss-with-csp">/xss-with-csp</a> — XSS attack is blocked by CSP</li>
        </ul>
      </section>

      <p>See the <code>README.md</code> for the theory.</p>
    </main>
  );
}
