import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import { Toaster } from '@/components/ui/toaster';
import { LanguageProvider } from '@/context/LanguageContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ExperiencePage from './pages/ExperiencePage.jsx';
import ContactPage from './pages/ContactPage.jsx';

// 🔍 CODE REVIEW #3 — Falta de Code Splitting / Lazy Loading
// Todos os componentes de página são importados de forma estática, o que significa
// que o bundle carregará TODAS as páginas de uma vez no primeiro acesso.
// Para uma SPA com múltiplas rotas, é fortemente recomendado usar React.lazy()
// com Suspense para carregar cada página apenas quando ela é acessada.
//
// Benefícios:
// - Redução do bundle inicial (melhora o First Contentful Paint)
// - Carregamento sob demanda por rota
// - Melhor pontuação no Lighthouse / Core Web Vitals
//
// ✅ Sugestão de implementação:
// const HomePage = React.lazy(() => import('./pages/HomePage'));
// const AboutPage = React.lazy(() => import('./pages/AboutPage'));
// // ...e assim por diante
//
// E então envolver as <Routes> com:
// <Suspense fallback={<div>Carregando...</div>}>
//   <Routes>...</Routes>
// </Suspense>

// 🔍 CODE REVIEW #4 — Ordem dos Providers: Router dentro de LanguageProvider
// Atualmente o <Router> está aninhado dentro de <LanguageProvider> e <ThemeProvider>.
// Isso é funcionalmente correto, mas mistura providers de estado de aplicação
// com infraestrutura de roteamento. Uma convenção mais limpa é colocar o
// <Router> no nível mais externo (ou no main.jsx) e manter os providers de
// estado dentro dele. Isso também facilita o uso de hooks de roteamento
// (useNavigate, useLocation) dentro de qualquer provider se necessário no futuro.
//
// ✅ Sugestão de ordem:
// <Router>
//   <ThemeProvider>
//     <LanguageProvider>
//       ...
//     </LanguageProvider>
//   </ThemeProvider>
// </Router>

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
          <Toaster />
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
