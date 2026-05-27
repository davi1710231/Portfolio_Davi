import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';

// 🔍 CODE REVIEW #5 — Dados de configuração de tema misturados com lógica de contexto
// O objeto `themes` com todas as variáveis CSS está declarado diretamente neste
// arquivo de contexto. Isso viola o Princípio da Responsabilidade Única (SRP).
// O contexto deveria conter apenas a lógica de estado; os dados de configuração
// dos temas deveriam estar em um arquivo separado, como `src/config/themes.js`
// ou `src/constants/themes.js`.
//
// Benefícios da separação:
// - Facilita adicionar/remover temas sem tocar na lógica do contexto
// - Melhora a legibilidade: o contexto fica focado no comportamento
// - Permite importar `themes` em outros lugares sem importar o contexto inteiro
//
// ✅ Sugestão: mover o objeto `themes` para `src/constants/themes.js`
// e importá-lo aqui e nos componentes que precisam dele.

export const themes = {
  dark: {
    label: 'Dark',
    icon: '🌙',
    vars: {
      '--background': '222 47% 11%',
      '--foreground': '220 13% 91%',
      '--card': '217 33% 17%',
      '--card-foreground': '220 13% 91%',
      '--popover': '217 33% 17%',
      '--popover-foreground': '220 13% 91%',
      '--primary': '199 89% 48%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '160 84% 39%',
      '--secondary-foreground': '0 0% 100%',
      '--muted': '215 25% 27%',
      '--muted-foreground': '220 13% 71%',
      '--accent': '199 89% 48%',
      '--accent-foreground': '0 0% 100%',
      '--destructive': '0 84% 60%',
      '--destructive-foreground': '0 0% 100%',
      '--border': '215 25% 27%',
      '--input': '215 25% 27%',
      '--ring': '199 89% 48%',
    },
  },
  light: {
    label: 'Light',
    icon: '☀️',
    vars: {
      '--background': '210 40% 98%',
      '--foreground': '222 47% 11%',
      '--card': '0 0% 100%',
      '--card-foreground': '222 47% 11%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '222 47% 11%',
      '--primary': '199 89% 40%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '160 84% 32%',
      '--secondary-foreground': '0 0% 100%',
      '--muted': '210 40% 93%',
      '--muted-foreground': '215 16% 47%',
      '--accent': '199 89% 40%',
      '--accent-foreground': '0 0% 100%',
      '--destructive': '0 84% 60%',
      '--destructive-foreground': '0 0% 100%',
      '--border': '214 32% 85%',
      '--input': '214 32% 85%',
      '--ring': '199 89% 40%',
    },
  },
  purple: {
    label: 'Purple',
    icon: '🔮',
    vars: {
      '--background': '270 40% 8%',
      '--foreground': '280 20% 92%',
      '--card': '268 35% 14%',
      '--card-foreground': '280 20% 92%',
      '--popover': '268 35% 14%',
      '--popover-foreground': '280 20% 92%',
      '--primary': '270 91% 65%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '300 60% 55%',
      '--secondary-foreground': '0 0% 100%',
      '--muted': '268 28% 22%',
      '--muted-foreground': '280 15% 68%',
      '--accent': '270 91% 65%',
      '--accent-foreground': '0 0% 100%',
      '--destructive': '0 84% 60%',
      '--destructive-foreground': '0 0% 100%',
      '--border': '268 28% 22%',
      '--input': '268 28% 22%',
      '--ring': '270 91% 65%',
    },
  },
};

// 🔍 CODE REVIEW #6 — Falta de validação do valor lido do localStorage
// O estado inicial lê `localStorage.getItem('portfolioTheme')` e usa o resultado
// diretamente como tema. Se alguém alterar manualmente o localStorage para um
// valor inválido (ex: "banana"), o app pode quebrar silenciosamente ao tentar
// acessar `themes["banana"]?.vars` (retorna undefined) e aplicar CSS incorreto.
//
// ✅ Sugestão: validar o valor lido antes de usá-lo:
// const saved = localStorage.getItem('portfolioTheme');
// return (saved && themes[saved]) ? saved : 'dark';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('portfolioTheme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('portfolioTheme', theme);
    const root = document.documentElement;
    const vars = themes[theme]?.vars || themes.dark.vars;
    Object.entries(vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    root.classList.remove('theme-dark', 'theme-light', 'theme-purple');
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  // 🔍 CODE REVIEW #7 — `cycleTheme` com lista de temas duplicada (Magic Array)
  // A função `cycleTheme` declara internamente o array `['dark', 'light', 'purple']`,
  // que é uma duplicação das chaves do objeto `themes`. Se um novo tema for adicionado
  // ao objeto `themes`, o desenvolvedor precisará lembrar de atualizar este array
  // também — o que é um "shotgun surgery" (code smell).
  //
  // ✅ Sugestão: derivar a ordem diretamente das chaves do objeto themes:
  // const cycleTheme = () => {
  //   const order = Object.keys(themes); // ['dark', 'light', 'purple']
  //   setTheme(prev => order[(order.indexOf(prev) + 1) % order.length]);
  // };

  const cycleTheme = () => {
    const order = ['dark', 'light', 'purple'];
    const currentIndex = order.indexOf(theme);
    setTheme(order[(currentIndex + 1) % order.length]);
  };

  // 🔍 CODE REVIEW #8 — Valor do contexto não está memoizado (useMemo)
  // O objeto `value` passado ao Provider é recriado a cada render do ThemeProvider,
  // causando re-renders desnecessários em todos os consumidores do contexto.
  // Usar `useMemo` garante que o objeto de valor só seja recriado quando o estado
  // realmente mudar.
  //
  // ✅ Sugestão:
  // const value = useMemo(
  //   () => ({ theme, setTheme, cycleTheme, themes }),
  //   [theme]
  // );
  // return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
