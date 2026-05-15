import HomePage from './HomePage.jsx';
import DemoPage from './DemoPage.jsx';

// Client-side navigation would change the URL without a reload — and CSP is
// set in the initial HTTP response header, so switching routes without a
// reload would keep the same CSP. That's why we use <a> with full reload
// (not react-router).
export default function App() {
  const path = window.location.pathname;
  const modes = {
    '/no-csp':      { title: 'No CSP',           description: 'No CSP header sent. Everything executes.' },
    '/with-csp':    { title: 'Strict CSP',       description: 'CSP applied. Dangerous content is blocked.' },
    '/report-only': { title: 'CSP Report-Only',  description: 'CSP is sent but not enforced — only violations are logged.' },
  };

  if (modes[path]) {
    return <DemoPage mode={modes[path]} />;
  }
  return <HomePage />;
}
