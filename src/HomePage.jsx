export default function HomePage() {
  return (
    <main>
      <h1>Content Security Policy Study</h1>
      <p>
        Open each route with the <strong>browser DevTools open (Console tab)</strong>{' '}
        and compare which resources execute and which are blocked:
      </p>
      <ul>
        <li><a href="/no-csp">/no-csp</a> — no CSP, everything executes</li>
        <li><a href="/with-csp">/with-csp</a> — strict CSP, dangerous content is blocked</li>
        <li><a href="/report-only">/report-only</a> — report-only mode: violations are logged but not blocked</li>
      </ul>
      <p>See the <code>README.md</code> for the theory.</p>
    </main>
  );
}
