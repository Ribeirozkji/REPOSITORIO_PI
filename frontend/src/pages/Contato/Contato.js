// src/pages/Contato/Contato.js
// Pagina /contato: formulario funcional de suporte com validacao de campos.
// Envia para POST /api/contato (backend), que persiste em `contatos`
// (user_id preenchido quando o parceiro esta logado).

import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import {
  MessageSquareText, Mail, Phone, MapPin, Send, CheckCircle2
} from 'lucide-react';
import InstitutionalHeader from '../../components/layout/InstitutionalHeader';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import '../Institucional/institucional.css';

const FORM_VAZIO = { nome: '', email: '', assunto: '', mensagem: '' };

export default function Contato() {
  const { usuario, usuarioId } = useAuth();
  const [form, setForm] = useState(() => ({
    ...FORM_VAZIO,
    nome: usuario?.nome_completo || usuario?.nome_usuario || '',
    email: usuario?.email || ''
  }));
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erroGlobal, setErroGlobal] = useState(null);

  const updateForm = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => {
      const proximo = { ...atual };
      delete proximo[campo];
      return proximo;
    });
  };

  const validar = () => {
    const novos = {};
    if (!form.nome.trim()) novos.nome = 'Informe seu nome.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      novos.email = 'Informe um email valido.';
    }
    if (!form.assunto.trim()) novos.assunto = 'Informe o assunto.';
    if (form.mensagem.trim().length < 10) {
      novos.mensagem = 'A mensagem deve ter pelo menos 10 caracteres.';
    }
    return novos;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const novos = validar();
    setErros(novos);
    setErroGlobal(null);

    if (Object.keys(novos).length > 0) return;

    setSalvando(true);
    try {
      await api.post(
        '/contato',
        {
          nome: form.nome.trim(),
          email: form.email.trim(),
          assunto: form.assunto.trim(),
          mensagem: form.mensagem.trim()
        },
        { headers: usuarioId ? { 'x-user-id': String(usuarioId) } : {} }
      );
      setEnviado(true);
      setForm(FORM_VAZIO);
    } catch (err) {
      const msg =
        err?.response?.data?.campos?.join(' ') ||
        err?.response?.data?.error ||
        'Nao foi possivel enviar sua mensagem. Verifique se o backend esta no ar e tente novamente.';
      setErroGlobal(msg);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="institucional-page">
      <InstitutionalHeader titulo="Fale conosco" />

      <section className="institucional-hero">
        <Container>
          <span className="institucional-eyebrow">
            <MessageSquareText size={14} />
            Suporte
          </span>
          <h1 className="institucional-titulo">Fale conosco</h1>
          <p className="institucional-subtitulo">
            Envie sua duvida, sugestao ou solicitacao de suporte. Nossa
            equipe responde em ate 1 dia util.
          </p>
        </Container>
      </section>

      <section className="institucional-corpo">
        <Container>
          <Card className="border-0 shadow-sm institucional-contato-card">
            <Row className="g-0">
              <Col lg={4}>
                <div className="institucional-contato-info">
                  <h3>Outros canais</h3>
                  <p>
                    Prefere falar direto? Utilize um dos canais abaixo ou
                    consulte nossa central de duvidas.
                  </p>
                  <div className="institucional-contato-item">
                    <Mail size={17} />
                    contato@hospeda.com.br
                  </div>
                  <div className="institucional-contato-item">
                    <Phone size={17} />
                    (85) 4000-0000
                  </div>
                  <div className="institucional-contato-item">
                    <MapPin size={17} />
                    Fortaleza, Ceara - Brasil
                  </div>
                  <p className="mt-4">
                    Atendimento de segunda a sexta, das 8h as 18h.
                  </p>
                </div>
              </Col>

              <Col lg={8}>
                <Card.Body className="p-4 p-md-5">
                  {enviado && (
                    <Alert variant="success" className="rounded-4">
                      <div className="d-flex align-items-center gap-2">
                        <CheckCircle2 size={20} />
                        <div>
                          <strong>Mensagem enviada!</strong>
                          <div className="small">
                            Registramos sua solicitacao e responderemos em
                            breve.
                          </div>
                        </div>
                      </div>
                    </Alert>
                  )}

                  {erroGlobal && (
                    <Alert variant="danger" className="rounded-4">
                      {erroGlobal}
                    </Alert>
                  )}

                  <Form onSubmit={handleSubmit} noValidate>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="fw-bold small">
                            Nome completo *
                          </Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Seu nome"
                            value={form.nome}
                            onChange={(e) => updateForm('nome', e.target.value)}
                            isInvalid={Boolean(erros.nome)}
                          />
                          <Form.Control.Feedback type="invalid">
                            {erros.nome}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group>
                          <Form.Label className="fw-bold small">
                            Email *
                          </Form.Label>
                          <Form.Control
                            type="email"
                            placeholder="nome@exemplo.com"
                            value={form.email}
                            onChange={(e) => updateForm('email', e.target.value)}
                            isInvalid={Boolean(erros.email)}
                          />
                          <Form.Control.Feedback type="invalid">
                            {erros.email}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>

                      <Col xs={12}>
                        <Form.Group>
                          <Form.Label className="fw-bold small">
                            Assunto *
                          </Form.Label>
                          <Form.Select
                            value={form.assunto}
                            onChange={(e) =>
                              updateForm('assunto', e.target.value)
                            }
                            isInvalid={Boolean(erros.assunto)}
                          >
                            <option value="">Selecione um assunto</option>
                            <option value="Duvida sobre cadastro">
                              Duvida sobre cadastro
                            </option>
                            <option value="Assistente de IA">
                              Assistente de IA
                            </option>
                            <option value="Problema tecnico">
                              Problema tecnico
                            </option>
                            <option value="Cobranca e pagamentos">
                              Cobranca e pagamentos
                            </option>
                            <option value="Outros">Outros</option>
                          </Form.Select>
                          <Form.Control.Feedback type="invalid">
                            {erros.assunto}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>

                      <Col xs={12}>
                        <Form.Group>
                          <Form.Label className="fw-bold small">
                            Mensagem *
                          </Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={5}
                            placeholder="Descreva sua solicitacao com detalhes..."
                            value={form.mensagem}
                            onChange={(e) =>
                              updateForm('mensagem', e.target.value)
                            }
                            isInvalid={Boolean(erros.mensagem)}
                          />
                          <Form.Control.Feedback type="invalid">
                            {erros.mensagem}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>

                      <Col xs={12}>
                        <Button
                          type="submit"
                          disabled={salvando}
                          className="rounded-pill px-5 py-2 fw-bold"
                          style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
                        >
                          {salvando ? (
                            <>
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                className="me-2"
                              />
                              Enviando...
                            </>
                          ) : (
                            <>
                              <Send size={16} className="me-2" />
                              Enviar mensagem
                            </>
                          )}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </Card.Body>
              </Col>
            </Row>
          </Card>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
