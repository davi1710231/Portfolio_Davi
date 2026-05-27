import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@/App';
import '@/index.css';

// 🔍 CODE REVIEW #1 — Ausência de React.StrictMode
// O ponto de entrada da aplicação não envolve o <App /> com <React.StrictMode>.
// O StrictMode é uma ferramenta de desenvolvimento que ajuda a identificar
// efeitos colaterais acidentais, usos de APIs depreciadas e problemas de
// renderização dupla em componentes. Sua ausência pode deixar bugs silenciosos
// passarem despercebidos durante o desenvolvimento.
//
// ✅ Sugestão:
// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     <App />
//   </React.StrictMode>
// );
//
// 🔍 CODE REVIEW #2 — Ausência de Error Boundary global
// Sem um componente ErrorBoundary envolvendo o <App />, qualquer erro de
// renderização não capturado derrubará a aplicação inteira com uma tela em branco.
// Boas práticas recomendam um ErrorBoundary no topo da árvore para apresentar
// ao usuário uma mensagem amigável em vez de uma tela vazia.
//
// ✅ Sugestão: criar um componente ErrorBoundary (classe) e usá-lo aqui:
// <React.StrictMode>
//   <ErrorBoundary fallback={<p>Algo deu errado. Recarregue a página.</p>}>
//     <App />
//   </ErrorBoundary>
// </React.StrictMode>

ReactDOM.createRoot(document.getElementById('root')).render(
	<App />
);
