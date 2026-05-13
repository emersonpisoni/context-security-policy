import { useEffect, useState } from 'react';

function Teste({ titulo, descricao, status }) {
  const cor = status.startsWith('OK') ? '#1a7f37' : status.startsWith('BLOQUEADO') ? '#b91c1c' : '#666';
  return (
    <section>
      <h2>{titulo}</h2>
      <p className="descricao">{descricao}</p>
      <p style={{ color: cor, fontWeight: 600 }}>{status}</p>
    </section>
  );
}

export default function DemoPage({ modo }) {
  const [resEval, setResEval]       = useState('executando…');
  const [resFetch, setResFetch]     = useState('executando…');
  const [resScript, setResScript]   = useState('executando…');
  const [resImg, setResImg]         = useState('aguardando carregamento…');
  const [resIframe, setResIframe]   = useState('aguardando carregamento…');
  const [resStyle, setResStyle]     = useState('verifique visualmente abaixo');

  useEffect(() => {
    // 1. eval — bloqueado por script-src sem 'unsafe-eval'
    try {
      // eslint-disable-next-line no-eval
      const r = eval('2 + 2');
      setResEval('OK — eval funcionou, retornou ' + r);
    } catch (e) {
      setResEval('BLOQUEADO — ' + e.message);
    }

    // 2. fetch para origem externa — bloqueado por connect-src 'self'
    fetch('https://api.github.com/zen')
      .then((r) => r.text())
      .then((t) => setResFetch('OK — fetch externo retornou: "' + t.slice(0, 60) + '"'))
      .catch((e) => setResFetch('BLOQUEADO — ' + e.message));

    // 3. Carregar script de CDN externa dinamicamente — bloqueado por script-src 'self'
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js';
    s.onload  = () => setResScript('OK — script externo (lodash) carregou: typeof _ = ' + typeof window._);
    s.onerror = () => setResScript('BLOQUEADO — script externo recusado pelo CSP');
    document.body.appendChild(s);
  }, []);

  return (
    <main>
      <p><a href="/">← voltar</a></p>
      <h1>Demo: {modo.titulo}</h1>
      <p>{modo.descricao}</p>

      <Teste
        titulo="1. eval()"
        descricao="CSP bloqueia eval por padrão. Permitir exigiria 'unsafe-eval'."
        status={resEval}
      />

      <Teste
        titulo="2. fetch para origem externa"
        descricao="Controlado por connect-src. Com 'self' apenas, requisições para outros hosts falham."
        status={resFetch}
      />

      <Teste
        titulo="3. Script de CDN externa (injetado em runtime)"
        descricao="Controlado por script-src. Adicionar <script src='https://cdn…'> dinamicamente é bloqueado se a origem não estiver na lista."
        status={resScript}
      />

      <section>
        <h2>4. Imagem de origem externa</h2>
        <p className="descricao">Controlada por img-src. Com 'self' apenas, imagens de outros hosts falham.</p>
        <img
          src="https://placehold.co/120x60"
          alt="placeholder externo"
          onLoad={() => setResImg('OK — imagem externa carregou')}
          onError={() => setResImg('BLOQUEADO — imagem externa recusada')}
        />
        <p style={{ fontWeight: 600 }}>{resImg}</p>
      </section>

      <section>
        <h2>5. Iframe de origem externa</h2>
        <p className="descricao">Controlado por frame-src (ou default-src). Com 'self' apenas, frames de outros hosts falham.</p>
        <iframe
          title="iframe externo"
          src="https://example.com"
          width="300"
          height="120"
          onLoad={() => setResIframe('OK — iframe externo carregou')}
          onError={() => setResIframe('BLOQUEADO — iframe externo recusado')}
        />
        <p style={{ fontWeight: 600 }}>{resIframe}</p>
      </section>

      <section>
        <h2>6. style inline (atributo style=)</h2>
        <p className="descricao">
          Atributo <code>style</code> é controlado por <code>style-src-attr</code> / <code>style-src</code>. Sem <code>'unsafe-inline'</code> ele é bloqueado.
          Se o texto vermelho abaixo NÃO estiver vermelho, o CSP bloqueou.
        </p>
        <p style={{ color: 'red', fontWeight: 700 }}>Esse texto deveria estar vermelho via style inline.</p>
        <p>{resStyle}</p>
      </section>
    </main>
  );
}
