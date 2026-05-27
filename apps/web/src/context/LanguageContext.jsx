import React, { createContext, useState, useContext, useEffect, useMemo, useCallback } from 'react';
import translations from '@/data/translations.json';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    const savedLanguage = localStorage.getItem('portfolioLanguage');
    return savedLanguage || 'pt-BR';
  });

  useEffect(() => {
    localStorage.setItem('portfolioLanguage', language);
  }, [language]);

  // 🔍 CODE REVIEW #9 — `toggleLanguage` usa lógica binária não escalável
  // A função alterna entre apenas dois idiomas com um if ternário hardcoded.
  // Se o projeto vier a suportar um terceiro idioma (ex: 'es-ES'), será necessário
  // refatorar esta função. O padrão é similar ao code smell encontrado em
  // `cycleTheme` no ThemeContext: a lógica deveria ser derivada dos dados disponíveis.
  //
  // ✅ Sugestão: derivar os idiomas disponíveis das chaves do JSON de traduções:
  // const availableLanguages = Object.keys(translations); // ['pt-BR', 'en-US']
  // const toggleLanguage = () => {
  //   setLanguage(prev => {
  //     const idx = availableLanguages.indexOf(prev);
  //     return availableLanguages[(idx + 1) % availableLanguages.length];
  //   });
  // };

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'pt-BR' ? 'en-US' : 'pt-BR'));
  };

  // 🔍 CODE REVIEW #10 — Função `t()` não está memoizada com useCallback
  // A função `t` é recriada a cada render de qualquer componente consumidor
  // do contexto. Como ela é passada pelo contexto para potencialmente dezenas
  // de componentes, isso pode gerar re-renders em cascata desnecessários.
  // Além disso, o acesso ao JSON de traduções (que é um objeto grande) é feito
  // sem nenhum cache — para cada chamada de `t('home.title')`, o sistema percorre
  // novamente a estrutura do objeto de ponta a ponta.
  //
  // ✅ Sugestão: envolver `t` em useCallback e o valor do provider em useMemo:
  // const t = useCallback((path) => {
  //   const keys = path.split('.');
  //   return keys.reduce((current, key) => current?.[key], translations[language]) ?? path;
  // }, [language]);
  //
  // const value = useMemo(() => ({ language, toggleLanguage, t }), [language, t]);

  const t = (path, options = {}) => {
    const keys = path.split('.');
    let current = translations[language];

    for (const key of keys) {
      if (current === undefined || current[key] === undefined) {
        console.warn(`Translation key not found: ${path} for language: ${language}`);
        return path;
      }
      current = current[key];
    }

    return current;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
