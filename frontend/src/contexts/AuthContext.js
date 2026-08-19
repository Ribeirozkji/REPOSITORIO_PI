import React, { createContext, useState, useEffect, useMemo } from 'react';

export const AuthContext = createContext();

const CHAVE_SESSAO = 'usuario';

function lerSessao() {
  try {
    const bruto = localStorage.getItem(CHAVE_SESSAO);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Carregar usuario do localStorage ao iniciar
  useEffect(() => {
    setUsuario(lerSessao());
    setCarregando(false);
  }, []);

  // ID da sessao ativa: e a raiz do isolamento por usuario em toda a
  // aplicacao (API de hoteis e camada de IA usam este valor como user_id).
  const usuarioId = useMemo(() => {
    if (!usuario) return null;
    const id = usuario.id_usuario ?? usuario.id ?? usuario.user_id;
    return Number.isInteger(Number(id)) && Number(id) > 0 ? Number(id) : null;
  }, [usuario]);

  // Cadastro local (hospede) - mantem compatibilidade com o fluxo anterior
  const cadastrar = (dadosUsuario) => {
    const novoUsuario = {
      id: Date.now(),
      ...dadosUsuario,
      dataCadastro: new Date().toISOString(),
    };
    setUsuario(novoUsuario);
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(novoUsuario));
    return novoUsuario;
  };

  // Sessao vinda do backend (login/registro de parceiro)
  const definirSessao = (dadosUsuario) => {
    setUsuario(dadosUsuario);
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(dadosUsuario));
    return dadosUsuario;
  };

  // Atualizar perfil
  const atualizarPerfil = (dadosAtualizados) => {
    const usuarioAtualizado = { ...usuario, ...dadosAtualizados };
    setUsuario(usuarioAtualizado);
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuarioAtualizado));
    return usuarioAtualizado;
  };

  // Logout
  const logout = () => {
    setUsuario(null);
    localStorage.removeItem(CHAVE_SESSAO);
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        usuarioId,
        carregando,
        cadastrar,
        definirSessao,
        atualizarPerfil,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook personalizado para usar o contexto
export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
