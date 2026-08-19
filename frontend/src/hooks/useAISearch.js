// src/hooks/useAISearch.js
//
// Hook de consulta da IA com ISOLAMENTO POR user_id.
// Equivalente funcional (JavaScript) do modulo `useAISearch.ts`:
//  - envia o `user_id` da sessao ativa no header `x-user-id`;
//  - usa a rota /api/ai-search do ai-service, que injeta o id do usuario
//    na query SQL (WHERE user_id = ?);
//  - trata a resposta amigavel de "nenhum hotel cadastrado" sem quebrar.

import { useCallback, useState } from 'react';
import aiApi from '../services/aiApi';

export default function useAISearch(usuarioId) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [escopo, setEscopo] = useState(null);

  const enviarPergunta = useCallback(
    async (prompt) => {
      const texto = String(prompt || '').trim();
      if (!texto) return null;

      setMessages((anteriores) => [
        ...anteriores,
        { sender: 'user', text: texto }
      ]);
      setIsLoading(true);
      setLastError(null);

      try {
        const { data } = await aiApi.post(
          '/ai-search',
          { prompt: texto },
          {
            headers: usuarioId ? { 'x-user-id': String(usuarioId) } : {}
          }
        );

        const reply =
          data?.reply ||
          'Nao encontrei uma resposta para essa consulta.';
        const novoEscopo = data?.escopo || null;

        setEscopo(novoEscopo);
        setMessages((anteriores) => [
          ...anteriores,
          { sender: 'ai', text: reply }
        ]);
        return reply;
      } catch (err) {
        const status = err?.response?.status;
        const mensagem =
          status === 401
            ? 'Sessao expirada. Faca login novamente para consultar seus dados.'
            : status === 500
            ? 'O servico de IA esta temporariamente indisponivel. Verifique se o ai-service esta rodando.'
            : 'Nao consegui consultar a IA agora. Tente novamente em instantes.';

        setLastError(mensagem);
        setMessages((anteriores) => [
          ...anteriores,
          { sender: 'ai', text: mensagem }
        ]);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [usuarioId]
  );

  const limparConversa = useCallback(() => {
    setMessages([]);
    setLastError(null);
    setEscopo(null);
  }, []);

  return {
    messages,
    isLoading,
    lastError,
    escopo,
    enviarPergunta,
    limparConversa
  };
}
