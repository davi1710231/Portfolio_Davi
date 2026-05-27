"use client";
// Inspired by react-hot-toast library
import * as React from "react"

const TOAST_LIMIT = 1

// 🔍 CODE REVIEW #27 — `TOAST_REMOVE_DELAY` com valor absurdamente alto
// O delay de remoção dos toasts está configurado como 1.000.000 milissegundos,
// o que equivale a aproximadamente 16 MINUTOS. Isso significa que um toast
// "removido" na verdade continua alocado na memória por 16 minutos após ser
// fechado. Em produção, isso pode causar vazamentos de memória acumulados
// (memory leaks) se muitos toasts forem disparados ao longo de uma sessão longa.
//
// O valor provavelmente foi copiado de um boilerplate do shadcn/ui sem revisão.
//
// ✅ Sugestão: usar um valor adequado ao UX desejado:
// const TOAST_REMOVE_DELAY = 5000; // 5 segundos é o padrão comum

const TOAST_REMOVE_DELAY = 1000000 // ⚠️ ~16 minutos — valor incorreto

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString();
}

const toastTimeouts = new Map()

// 🔍 CODE REVIEW #28 — Estado global mutável fora do React (antipadrão arquitetural)
// As variáveis `memoryState`, `listeners` e `count` são declaradas no escopo
// do módulo (variáveis globais de singleton). Isso é um antipadrão em React porque:
//
// 1. TESTABILIDADE: Testes unitários que importam este hook compartilham o mesmo
//    estado global entre si, causando interferência entre testes (test pollution).
//
// 2. SSR/CONCORRÊNCIA: Em ambientes com Server-Side Rendering ou React Concurrent
//    Mode, estado global de módulo pode causar comportamentos imprevisíveis entre
//    diferentes requests ou trees de renderização.
//
// 3. A diretiva `"use client"` no topo (linha 1) é específica do Next.js App Router
//    e não tem efeito algum num projeto Vite — é um artefato de cópia de código.
//
// ✅ Sugestão para uma implementação mais limpa: usar o Zustand para gerenciar
// o estado dos toasts de forma reativa e testável, ou mover o estado para dentro
// de um React Context dedicado.

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
	return
  }

  const timeout = setTimeout(() => {
	toastTimeouts.delete(toastId)
	dispatch({
	  type: "REMOVE_TOAST",
	  toastId: toastId,
	})
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state, action) => {
  switch (action.type) {
	case "ADD_TOAST":
	  return {
		...state,
		toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
	  };

	case "UPDATE_TOAST":
	  return {
		...state,
		toasts: state.toasts.map((t) =>
		  t.id === action.toast.id ? { ...t, ...action.toast } : t),
	  };

	case "DISMISS_TOAST": {
	  const { toastId } = action

	  // ! Side effects ! - This could be extracted into a dismissToast() action,
	  // but I'll keep it here for simplicity
	  if (toastId) {
		addToRemoveQueue(toastId)
	  } else {
		state.toasts.forEach((toast) => {
		  addToRemoveQueue(toast.id)
		})
	  }

	  return {
		...state,
		toasts: state.toasts.map((t) =>
		  t.id === toastId || toastId === undefined
			? {
				...t,
				open: false,
			  }
			: t),
	  };
	}
	case "REMOVE_TOAST":
	  if (action.toastId === undefined) {
		return {
		  ...state,
		  toasts: [],
		}
	  }
	  return {
		...state,
		toasts: state.toasts.filter((t) => t.id !== action.toastId),
	  };
  }
}

const listeners = [] // ⚠️ Estado global — ver CODE REVIEW #28

let memoryState = { toasts: [] } // ⚠️ Estado global — ver CODE REVIEW #28

function dispatch(action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
	listener(memoryState)
  })
}

function toast({
  ...props
}) {
  const id = genId()

  const update = (props) =>
	dispatch({
	  type: "UPDATE_TOAST",
	  toast: { ...props, id },
	})
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
	type: "ADD_TOAST",
	toast: {
	  ...props,
	  id,
	  open: true,
	  onOpenChange: (open) => {
		if (!open) dismiss()
	  },
	},
  })

  return {
	id: id,
	dismiss,
	update,
  }
}

function useToast() {
  const [state, setState] = React.useState(memoryState)

  React.useEffect(() => {
	listeners.push(setState)
	return () => {
	  const index = listeners.indexOf(setState)
	  if (index > -1) {
		listeners.splice(index, 1)
	  }
	};
  }, [state])

  return {
	...state,
	toast,
	dismiss: (toastId) => dispatch({ type: "DISMISS_TOAST", toastId }),
  };
}

export { useToast, toast }
