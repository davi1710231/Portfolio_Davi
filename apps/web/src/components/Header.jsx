import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useLanguage } from '@/context/LanguageContext.jsx';
import { useTheme, themes } from '@/context/ThemeContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';

// 🔍 CODE REVIEW #18 — Componente `ThemeToggle` declarado dentro de Header.jsx
// O componente `ThemeToggle` é um componente independente e reutilizável, mas
// está declarado no mesmo arquivo que `Header`. Isso viola o princípio de
// Separação de Responsabilidades (SRP) e impede a reutilização do `ThemeToggle`
// em outros contextos (ex: uma página de configurações futura).
//
// Benefícios da extração:
// - Cada componente tem seu próprio arquivo, facilitando a navegação no projeto
// - O `ThemeToggle` pode ser importado e usado em qualquer parte da aplicação
// - O arquivo Header.jsx fica mais limpo e focado
//
// ✅ Sugestão: mover para `src/components/ThemeToggle.jsx`

const ThemeToggle = () => {
  const { theme, cycleTheme } = useTheme();
  const current = themes[theme];
  const themeOrder = ['dark', 'light', 'purple'];
  const nextTheme = themeOrder[(themeOrder.indexOf(theme) + 1) % themeOrder.length];

  return (
    <button
      onClick={cycleTheme}
      title={`Switch to ${themes[nextTheme].label} theme`}
      className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/60 border border-border/50 hover:border-primary/40 hover:bg-primary/10 transition-all duration-200 text-foreground hover:text-primary text-xs font-medium"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={theme}
          initial={{ opacity: 0, scale: 0.7, rotate: -30 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.7, rotate: 30 }}
          transition={{ duration: 0.2 }}
          className="text-base leading-none"
        >
          {current.icon}
        </motion.span>
      </AnimatePresence>
      <AnimatePresence mode="wait">
        <motion.span
          key={`label-${theme}`}
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 4 }}
          transition={{ duration: 0.15 }}
        >
          {current.label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
};

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { language, toggleLanguage, t } = useLanguage();

  // 🔍 CODE REVIEW #19 — Event listener de scroll sem throttle/debounce
  // O handler `handleScroll` é disparado para CADA evento de scroll do usuário,
  // que pode ocorrer dezenas de vezes por segundo. Sem throttle ou debounce,
  // isso pode causar degradação de performance, especialmente em dispositivos
  // menos potentes ou com muitos componentes no Header re-renderizando.
  //
  // ✅ Sugestão: usar throttle da biblioteca lodash ou implementar manualmente:
  // const handleScroll = useCallback(() => {
  //   setIsScrolled(window.scrollY > 20);
  // }, []);
  //
  // Ou com throttle do lodash:
  // const handleScroll = useMemo(
  //   () => throttle(() => setIsScrolled(window.scrollY > 20), 100),
  //   []
  // );
  // Lembrar de cancelar o throttle no cleanup: return () => handleScroll.cancel();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 🔍 CODE REVIEW #20 — `navLinks` recriado a cada render sem memoização
  // O array `navLinks` é declarado diretamente no corpo do componente Header,
  // sendo recriado a cada render. Como ele depende de `t` (função do contexto),
  // qualquer re-render do Header gera um novo array — o que força o re-render
  // de todos os elementos filhos que recebem os links como prop.
  //
  // ✅ Sugestão: memoizar com useMemo:
  // const navLinks = useMemo(() => [
  //   { name: t('header.home'), path: '/' },
  //   ...
  // ], [t]);

  const navLinks = [
    { name: t('header.home'), path: '/' },
    { name: t('header.about'), path: '/about' },
    { name: t('header.projects'), path: '/projects' },
    { name: t('header.experience'), path: '/experience' },
    { name: t('header.contact'), path: '/contact' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/95 backdrop-blur-md shadow-lg border-b border-border' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center space-x-2 group">
            <span className="text-xl font-bold text-foreground">
              Davi<span className="text-primary">.</span>
            </span>
          </Link>

          <div className="flex items-center space-x-2 md:space-x-3">
            <nav className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    isActive(link.path)
                      ? 'text-primary bg-primary/10'
                      : 'text-foreground hover:text-primary hover:bg-primary/5'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <ThemeToggle />

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="flex items-center space-x-1.5 text-foreground hover:text-primary hover:bg-primary/10 transition-colors px-2"
              aria-label="Toggle Language"
            >
              <Globe className="w-4 h-4" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={language}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2 }}
                  className="font-medium text-xs"
                >
                  {language === 'pt-BR' ? 'PT' : 'EN'}
                </motion.span>
              </AnimatePresence>
            </Button>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="text-foreground">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] bg-card border-border">
                <div className="flex flex-col space-y-4 mt-8">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-xl">DV</span>
                    </div>
                    <span className="text-lg font-bold text-foreground">{t('header.menu')}</span>
                  </div>
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={`px-4 py-3 rounded-lg font-medium transition-all text-left text-sm ${
                        isActive(link.path)
                          ? 'text-primary bg-primary/10 border-l-4 border-primary'
                          : 'text-foreground hover:text-primary hover:bg-primary/5'
                      }`}
                    >
                      {link.name}
                    </Link>
                  ))}
                  <div className="pt-2">
                    <ThemeToggle />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
