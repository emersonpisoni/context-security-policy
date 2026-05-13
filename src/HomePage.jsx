export default function HomePage() {
  return (
    <main>
      <h1>Estudo de Content Security Policy</h1>
      <p>
        Abra cada rota com o <strong>DevTools do navegador aberto (aba Console)</strong>{' '}
        e compare quais recursos executam e quais são bloqueados:
      </p>
      <ul>
        <li><a href="/sem-csp">/sem-csp</a> — sem CSP, tudo executa</li>
        <li><a href="/com-csp">/com-csp</a> — com CSP estrito, conteúdo perigoso é bloqueado</li>
        <li><a href="/report-only">/report-only</a> — modo report-only: reporta violações sem bloquear</li>
      </ul>
      <p>Veja o <code>README.md</code> para a teoria.</p>
    </main>
  );
}
