import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

const app = express();
const PORT = 3000;

// Assets (JS, CSS, etc.) produced by the Vite build — served without a custom CSP.
// CSP is applied only on the initial HTML response of each route.
app.use('/assets', express.static(path.join(distDir, 'assets')));

const POLICIES = {
  '/with-csp': {
    header: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
  '/report-only': {
    header: 'Content-Security-Policy-Report-Only',
    value: "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'",
  },
};

function sendApp(req, res) {
  const policy = POLICIES[req.path];
  if (policy) {
    res.setHeader(policy.header, policy.value);
  }
  res.sendFile(path.join(distDir, 'index.html'));
}

app.get('/', sendApp);
app.get('/no-csp', sendApp);
app.get('/with-csp', sendApp);
app.get('/report-only', sendApp);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log('Routes:');
  console.log('  /            -> index');
  console.log('  /no-csp      -> no CSP');
  console.log('  /with-csp    -> strict CSP');
  console.log('  /report-only -> CSP report-only');
});
