import HomePage from './HomePage.jsx';
import DemoPage from './DemoPage.jsx';

// Navegação client-side mudaria a URL sem recarregar — e o CSP é definido
// no header da resposta HTTP inicial, então mudar de rota sem recarregar
// manteria o mesmo CSP. Por isso usamos <a> com full reload (não react-router).
export default function App() {
  const path = window.location.pathname;
  const modes = {
    '/sem-csp':     { titulo: 'Sem CSP',           descricao: 'Nenhum header CSP enviado. Tudo executa.' },
    '/com-csp':     { titulo: 'CSP estrito',       descricao: 'CSP aplicado. Conteúdo perigoso é bloqueado.' },
    '/report-only': { titulo: 'CSP Report-Only',   descricao: 'CSP envia, mas não bloqueia — só registra violações.' },
  };

  if (modes[path]) {
    return <DemoPage modo={modes[path]} />;
  }
  return <HomePage />;
}
