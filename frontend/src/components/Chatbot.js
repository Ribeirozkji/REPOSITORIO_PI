import React, { useEffect, useRef, useState } from 'react';
import { Button, Form, Alert } from 'react-bootstrap';
import { Bot, Database, LoaderCircle, Minimize2, Send, Sparkles, UserRound } from 'lucide-react';
import aiApi from '../services/aiApi';
import { useAuth } from '../contexts/AuthContext';
import './Chatbot.css';

const INITIAL_MESSAGES = [
  {
    sender: 'ai',
    text: 'Ola! Sou o assistente IA do Hospeda+. Consulto exclusivamente os dados dos seus hoteis cadastrados.'
  }
];

const QUICK_PROMPTS = [
  'Quais hoteis eu tenho cadastrados?',
  'Qual o preco medio dos meus hoteis?',
  'Quais sao meus hoteis mais bem avaliados?'
];

export default function Chatbot({ defaultOpen = false }) {
  const { usuarioId } = useAuth();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [erroSessao, setErroSessao] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const enviarPergunta = async (customPrompt) => {
    const prompt = (customPrompt || input).trim();
    if (!prompt || isLoading) return;

    // Isolamento por user_id: sem sessao, a IA nao tem o que consultar.
    if (!usuarioId) {
      setErroSessao(true);
      return;
    }
    setErroSessao(false);

    const userMessage = { sender: 'user', text: prompt };
    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Rota /api/ai-search: injeta user_id na query SQL (WHERE user_id = ?)
      const { data } = await aiApi.post(
        '/ai-search',
        { prompt },
        { headers: { 'x-user-id': String(usuarioId) } }
      );

      const aiMessage = {
        sender: 'ai',
        text: data?.reply || 'Nao encontrei uma resposta para essa consulta.'
      };

      setMessages((currentMessages) => [...currentMessages, aiMessage]);
    } catch (err) {
      const status = err?.response?.status;
      const texto =
        status === 401
          ? 'Sessao expirada. Faca login novamente para consultar seus hoteis.'
          : status === 500
          ? 'O servico de IA esta temporariamente indisponivel. Verifique se o ai-service esta rodando.'
          : 'Nao consegui consultar a IA agora. Tente novamente em instantes.';
      setMessages((currentMessages) => [
        ...currentMessages,
        { sender: 'ai', text: texto }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        className="chatbot-launcher"
        onClick={() => setIsOpen(true)}
        aria-label="Abrir chatbot IA"
        title="Abrir chatbot IA"
      >
        <Bot size={26} />
        <span className="chatbot-launcher-status" />
      </button>
    );
  }

  return (
    <section className="chatbot-shell" aria-label="Chatbot IA Hospeda+">
      <header className="chatbot-header">
        <div className="chatbot-avatar">
          <Bot size={22} />
        </div>
        <div>
          <span>Assistente IA</span>
          <h2>Hospeda+ Intelligence</h2>
        </div>
        <div className="chatbot-status">
          <span />
          Online
        </div>
        <button
          type="button"
          className="chatbot-minimize-button"
          onClick={() => setIsOpen(false)}
          aria-label="Minimizar chatbot IA"
          title="Minimizar chatbot IA"
        >
          <Minimize2 size={17} />
        </button>
      </header>

      <div className="chatbot-context-bar">
        <Database size={15} />
        <span>Consulta apenas os seus hoteis (isolamento por user_id)</span>
      </div>

      {erroSessao && (
        <Alert variant="warning" className="m-3 rounded-4" dismissible onClose={() => setErroSessao(false)}>
          <strong>Sessao necessaria.</strong> Faca login primeiro para que a
          IA possa consultar os hoteis vinculados a sua conta.
        </Alert>
      )}

      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <article
            key={`${msg.sender}-${index}`}
            className={`chatbot-message chatbot-message-${msg.sender}`}
          >
            <div className="chatbot-message-icon">
              {msg.sender === 'user' ? <UserRound size={16} /> : <Sparkles size={16} />}
            </div>
            <div className="chatbot-bubble">
              <span>{msg.sender === 'user' ? 'Voce' : 'IA Hospeda+'}</span>
              <p>{msg.text}</p>
            </div>
          </article>
        ))}

        {isLoading && (
          <article className="chatbot-message chatbot-message-ai">
            <div className="chatbot-message-icon">
              <Sparkles size={16} />
            </div>
            <div className="chatbot-bubble chatbot-loading-bubble">
              <span>IA Hospeda+</span>
              <p>
                <LoaderCircle size={16} className="chatbot-spinner" />
                Consultando seus dados...
              </p>
            </div>
          </article>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chatbot-quick-prompts" aria-label="Perguntas rapidas">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => enviarPergunta(prompt)}
            disabled={isLoading}
          >
            {prompt}
          </button>
        ))}
      </div>

      <Form
        className="chatbot-form"
        onSubmit={(e) => {
          e.preventDefault();
          enviarPergunta();
        }}
      >
        <Form.Control
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            usuarioId
              ? 'Pergunte sobre seus hoteis...'
              : 'Faca login para consultar seus hoteis...'
          }
          aria-label="Mensagem para a IA"
        />
        <Button type="submit" disabled={isLoading || !input.trim()} aria-label="Enviar mensagem">
          <Send size={18} />
        </Button>
      </Form>
    </section>
  );
}
