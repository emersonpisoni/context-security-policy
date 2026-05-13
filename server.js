import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

const app = express();
const PORT = 3000;

// Assets (JS, CSS, etc.) gerados pelo build do Vite — servidos sem CSP customizado.
// O CSP é aplicado apenas no HTML inicial de cada rota.
app.use('/assets', express.static(path.join(distDir, 'assets')));

const POLICIES = {
  '/com-csp': {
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
app.get('/sem-csp', sendApp);
app.get('/com-csp', sendApp);
app.get('/report-only', sendApp);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log('Rotas:');
  console.log('  /            -> índice');
  console.log('  /sem-csp     -> sem CSP');
  console.log('  /com-csp     -> CSP estrito');
  console.log('  /report-only -> CSP report-only');
});
