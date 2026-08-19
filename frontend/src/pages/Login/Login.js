import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import './Login.css';

export default function Login({ onSwitchToRegister, onBackToHome }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { definirSessao } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { data } = await api.post('/login', { email, senha });

      if (data.success) {
        definirSessao({
          id_usuario: data.user_id ?? data.id_usuario,
          nome_usuario: data.nome_usuario,
          nome_completo: data.nome_usuario,
          email: data.email,
          perfil: data.perfil
        });

        alert('Login realizado com sucesso!');
        navigate('/'); // <--- ALTERADO AQUI: Redireciona para a Home em vez do Dashboard
      } else {
        setError('Credenciais inválidas');
      }
    } catch (err) {
      setError('Erro ao conectar ao servidor');
    } finally {
      setIsLoading(false);
    }
  };

  // Função para lidar com o clique no botão Cadastre-se
  const handleRegisterClick = () => {
    if (typeof onSwitchToRegister === 'function') {
      onSwitchToRegister();
    } else {
      navigate('/cadastro-hospede');
    }
  };

  return (
    <div className="auth-page login-page">
      <div
        className="auth-background"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1920&q=80')" }}
      />
      <div className="auth-overlay" />

      <button
        type="button"
        onClick={onBackToHome || (() => navigate('/'))}
        className="auth-back-button"
      >
        Voltar ao início
      </button>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="auth-card auth-card-login"
      >
        <div className="auth-header">
          <h2 className="auth-title">Login - HostFlow</h2>
          <p className="auth-subtitle">
            Insira suas credenciais para gerenciar suas estadias.
          </p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="alert alert-danger auth-alert">
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label className="auth-label" htmlFor="login-email">Email</label>
            <div className="auth-input-group">
              <span className="auth-input-icon">
                <Mail size={18} />
              </span>
              <input
                id="login-email"
                type="email"
                required
                placeholder="Digite seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control auth-input"
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="login-password">Senha</label>
            <div className="auth-input-group">
              <span className="auth-input-icon">
                <Lock size={18} />
              </span>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="form-control auth-input auth-input-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="auth-password-toggle"
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="btn auth-submit-button"
          >
            {isLoading ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <>
                Entrar
                <ArrowRight size={18} />
              </>
            )}
          </motion.button>
        </form>

        <div className="auth-footer">
          <p>
            Não tem uma conta de hóspede?{' '}
            <button 
              type="button" 
              onClick={handleRegisterClick} 
              className="auth-link-button"
            >
              Cadastre-se
            </button>
          </p>
          <div className="auth-copyright">Hospeda + &copy; 2026</div>
        </div>
      </motion.div>
    </div>
  );
}