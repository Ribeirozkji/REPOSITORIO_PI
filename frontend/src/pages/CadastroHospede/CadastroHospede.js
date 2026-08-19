import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Calendar, ArrowRight } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import './CadastroHospede.css';

export default function CadastroHospede({ onSwitchToLogin, onBackToHome }) {
  const { cadastrar } = useAuth();
  const [form, setForm] = useState({
    nome_completo: '',
    email: '',
    telefone: '',
    aniversario: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (typeof cadastrar === 'function') {
        cadastrar(form);
      }

      try {
        await api.post('/hospedes', {
          nome_hospedes: form.nome_completo,
          email: form.email,
          telefone: form.telefone,
          aniversario: form.aniversario
        });
      } catch (backendErr) {
        console.warn('Backend não disponível, usando localStorage');
      }

      alert('Cadastro realizado com sucesso!');
      navigate('/');
    } catch (err) {
      setError('Erro ao realizar cadastro.');
    } finally {
      setIsLoading(false);
    }
  };

  const updateForm = (field, value) => {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
  };

  // Trata o clique no botão de ir para a tela de Login
  const handleLoginClick = () => {
    if (typeof onSwitchToLogin === 'function') {
      onSwitchToLogin();
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="guest-register-page register-page">
      <div
        className="guest-register-background"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1920&q=80')" }}
      />
      <div className="guest-register-overlay" />

      <button
        type="button"
        onClick={onBackToHome || (() => navigate('/'))}
        className="guest-register-back-button"
      >
        Voltar ao início
      </button>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="guest-register-card"
      >
        <div className="guest-register-header">
          <h2 className="guest-register-title">Cadastro de Hóspede</h2>
          <p className="guest-register-subtitle">
            Preencha seus dados para começar a reservar estadias incríveis.
          </p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="alert alert-danger guest-register-alert">
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="guest-register-form">
          <div className="guest-register-field">
            <label className="guest-register-label" htmlFor="guest-name">Nome completo</label>
            <div className="guest-register-input-group">
              <span className="guest-register-input-icon">
                <User size={18} />
              </span>
              <input
                id="guest-name"
                type="text"
                required
                placeholder="Seu nome e sobrenome"
                value={form.nome_completo}
                onChange={(e) => updateForm('nome_completo', e.target.value)}
                className="form-control guest-register-input"
              />
            </div>
          </div>

          <div className="guest-register-field">
            <label className="guest-register-label" htmlFor="guest-email">Email</label>
            <div className="guest-register-input-group">
              <span className="guest-register-input-icon">
                <Mail size={18} />
              </span>
              <input
                id="guest-email"
                type="email"
                required
                placeholder="nome@exemplo.com"
                value={form.email}
                onChange={(e) => updateForm('email', e.target.value)}
                className="form-control guest-register-input"
              />
            </div>
          </div>

          <div className="guest-register-field">
            <label className="guest-register-label" htmlFor="guest-phone">Telefone</label>
            <div className="guest-register-input-group">
              <span className="guest-register-input-icon">
                <Phone size={18} />
              </span>
              <input
                id="guest-phone"
                type="text"
                required
                placeholder="(00) 00000-0000"
                value={form.telefone}
                onChange={(e) => updateForm('telefone', e.target.value)}
                className="form-control guest-register-input"
              />
            </div>
          </div>

          <div className="guest-register-field">
            <label className="guest-register-label" htmlFor="guest-birthday">Aniversário</label>
            <div className="guest-register-input-group">
              <span className="guest-register-input-icon">
                <Calendar size={18} />
              </span>
              <input
                id="guest-birthday"
                type="date"
                value={form.aniversario}
                onChange={(e) => updateForm('aniversario', e.target.value)}
                className="form-control guest-register-input"
              />
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="btn guest-register-submit-button"
          >
            {isLoading ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <>
                Cadastrar Hóspede
                <ArrowRight size={18} />
              </>
            )}
          </motion.button>
        </form>

        <div className="guest-register-footer">
          <p>
            Já possui cadastro?{' '}
            <button 
              type="button" 
              onClick={handleLoginClick} 
              className="guest-register-link-button"
            >
              Fazer Login
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}