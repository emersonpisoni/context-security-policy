import { useEffect, useState } from 'react';

// Demo XSS payload — classic vector: <img> with broken src triggers onerror,
// which runs arbitrary JS in the victim's session context.
const XSS_PAYLOAD =
  `Hey! <img src=x onerror="alert('XSS executed!\\nStolen cookie: ' + document.cookie)">`;

export default function XssPage({ mode }) {
  // Simulate a sensitive cookie the attacker would like to steal.
  // In a real app, this would be a session token, CSRF token, etc.
  useEffect(() => {
    document.cookie = 'session=secret-token-abc123; SameSite=Lax';
  }, []);

  const [comments, setComments] = useState([
    { id: 1, author: 'alice', text: 'Hello, nice post!' },
    { id: 2, author: 'bob',   text: 'I agree with alice.' },
  ]);
  const [draft, setDraft] = useState('');

  function addComment() {
    if (!draft.trim()) return;
    setComments((cs) => [
      ...cs,
      { id: cs.length + 1, author: 'attacker', text: draft },
    ]);
    setDraft('');
  }

  return (
    <main>
      <p><a href="/">← back</a></p>
      <h1>XSS Demo — {mode.title}</h1>
      <p>{mode.description}</p>

      <section>
        <h2>How this works</h2>
        <p className="description">
          This page simulates a comment system that renders user input as raw HTML
          (using <code>dangerouslySetInnerHTML</code>) — which is a real-world bug
          that happens when developers forget to escape user-provided content.
        </p>
        <p className="description">
          The current page has set a fake sensitive cookie: <code>session=secret-token-abc123</code>.
          An attacker's goal is to leak it (or do anything else) in your browser context.
        </p>
      </section>

      <section>
        <h2>1. Try posting a normal comment</h2>
        <p className="description">Plain text works in both modes.</p>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="write a comment…"
          style={{ width: '100%', padding: '0.4rem' }}
        />
        <div style={{ marginTop: '0.5rem' }}>
          <button onClick={addComment}>Post comment</button>
          <button
            onClick={() => setDraft(XSS_PAYLOAD)}
            style={{ marginLeft: '0.5rem' }}
          >
            Fill with XSS payload
          </button>
        </div>
        <p className="description" style={{ marginTop: '0.5rem' }}>
          The XSS payload is:{' '}
          <code style={{ wordBreak: 'break-all' }}>{XSS_PAYLOAD}</code>
        </p>
      </section>

      <section>
        <h2>2. Comments (rendered as HTML — vulnerable!)</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {comments.map((c) => (
            <li
              key={c.id}
              style={{
                border: '1px solid #ddd',
                borderRadius: 4,
                padding: '0.5rem',
                marginBottom: '0.4rem',
                background: 'white',
              }}
            >
              <strong>{c.author}:</strong>{' '}
              {/* THIS IS THE BUG: rendering raw HTML from user input. */}
              <span dangerouslySetInnerHTML={{ __html: c.text }} />
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>3. What you should see</h2>
        <ul>
          <li>
            On <code>/xss-no-csp</code>: posting the XSS payload triggers an{' '}
            <code>alert()</code> showing the cookie. The attacker successfully ran
            code in your browser.
          </li>
          <li>
            On <code>/xss-with-csp</code>: the same payload is added to the DOM,
            but the browser refuses to run the inline <code>onerror</code> handler.
            The console shows a violation message. No alert.
          </li>
        </ul>
      </section>
    </main>
  );
}
