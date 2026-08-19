import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Container, Row, Col, Card, Button, Form, Badge, Spinner, Alert, Modal
} from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import {
  Hotel, MapPin, Building2, DollarSign, Star, SlidersHorizontal,
  Plus, Trash2, Pencil, ArrowLeft, Save, CheckCircle2, KeyRound, ListChecks, Image
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import './CadastroHotel.css';

const QUALIDADES = ['Economico', 'Conforto', 'Luxo', 'Premium'];

const SERVICOS_DISPONIVEIS = [
  'Wi-Fi', 'Piscina', 'Estacionamento', 'Cafe da Manha', 'Ar-Condicionado',
  'Academia', 'Restaurante', 'Bar', 'Pet Friendly', 'Transfer',
  'Lavanderia', 'TV a Cabo', 'Frigobar', 'Banheira', 'Sauna', 'Quadra de Esportes'
];

const formatterBRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const FORM_VAZIO = {
  nome: '',
  endereco: '',
  cidade: '',
  estado: '',
  preco_base: '',
  reputacao: 5,
  qualidade: 'Conforto',
  servicos: [],
  foto_url: ''
};

export default function CadastroHotelPage() {
  const navigate = useNavigate();
  const { usuario, usuarioId } = useAuth();

  const [form, setForm] = useState(FORM_VAZIO);
  const [erros, setErros] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [meusHoteis, setMeusHoteis] = useState([]);
  const [hotelEmEdicao, setHotelEmEdicao] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);
  const [showConfirmarExclusao, setShowConfirmarExclusao] = useState(false);

  const sessaoValida = Boolean(usuarioId && usuario);

  useEffect(() => {
    if (!sessaoValida) {
      setFeedback({
        tipo: 'warning',
        texto: 'Para cadastrar hoteis, faca login ou crie sua conta de parceiro.'
      });
    }
  }, [sessaoValida]);

  const carregarMeusHoteis = useCallback(async () => {
    if (!usuarioId) return;
    setIsLoading(true);
    setFeedback(null);
    try {
      const { data } = await api.get('/hotels', {
        params: { user_id: usuarioId }
      });
      setMeusHoteis(data.hoteis || []);
    } catch (err) {
      const status = err?.response?.status;
      const msg =
        status === 401
          ? 'Sessao expirada. Faca login novamente.'
          : 'Nao foi possivel carregar seus hoteis. Verifique se o backend esta no ar.';
      setFeedback({ tipo: 'danger', texto: msg });
    } finally {
      setIsLoading(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    if (sessaoValida) {
      carregarMeusHoteis();
    }
  }, [sessaoValida, carregarMeusHoteis]);

  const validarForm = useCallback(() => {
    const novosErros = {};

    if (!form.nome.trim()) novosErros.nome = 'Informe o nome do hotel.';
    if (!form.endereco.trim()) novosErros.endereco = 'Informe o endereco.';
    if (!form.cidade.trim()) novosErros.cidade = 'Informe a cidade.';
    if (!/^[A-Za-z]{2}$/.test(form.estado.trim())) {
      novosErros.estado = 'Estado com 2 letras (ex.: CE).';
    }

    const preco = Number(String(form.preco_base).replace(/[^\d.,-]/g, '').replace(',', '.'));
    if (!Number.isFinite(preco) || preco < 0) {
      novosErros.preco_base = 'Informe um preco base valido (ex.: 289,90).';
    }

    const reputacao = Number(form.reputacao);
    if (!Number.isInteger(reputacao) || reputacao < 1 || reputacao > 5) {
      novosErros.reputacao = 'A reputacao deve ser um score entre 1 e 5.';
    }

    if (!QUALIDADES.includes(form.qualidade)) {
      novosErros.qualidade = 'Selecione uma qualidade valida.';
    }

    if (!Array.isArray(form.servicos) || form.servicos.length === 0) {
      novosErros.servicos = 'Selecione ao menos um servico.';
    }

    return { novosErros, precoValido: preco };
  }, [form]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!sessaoValida) {
      navigate('/login');
      return;
    }

    const { novosErros, precoValido } = validarForm();
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      setFeedback({
        tipo: 'danger',
        texto: 'Corrija os campos destacados antes de salvar.'
      });
      return;
    }

    setSalvando(true);
    setFeedback(null);

    const payload = {
      user_id: usuarioId,
      nome: form.nome.trim(),
      endereco: form.endereco.trim(),
      cidade: form.cidade.trim(),
      estado: form.estado.trim().toUpperCase(),
      preco_base: precoValido,
      reputacao: Number(form.reputacao),
      qualidade: form.qualidade,
      servicos: form.servicos,
      foto_url: form.foto_url.trim()
    };

    try {
      if (hotelEmEdicao) {
        await api.put(`/hotels/${hotelEmEdicao.id_hotel}`, payload, {
          headers: { 'x-user-id': String(usuarioId) }
        });
        setFeedback({
          tipo: 'success',
          texto: 'Hotel atualizado com sucesso.'
        });
      } else {
        await api.post('/hotels', payload);
        setFeedback({
          tipo: 'success',
          texto: 'Hotel cadastrado com sucesso. Ele ja pode ser consultado pelo assistente IA.'
        });
      }

      setForm(FORM_VAZIO);
      setHotelEmEdicao(null);
      carregarMeusHoteis();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (err?.response?.data?.campos
          ? err.response.data.campos.join(' ')
          : 'Nao foi possivel salvar. Verifique se o backend esta no ar.');
      setFeedback({ tipo: 'danger', texto: msg });
    } finally {
      setSalvando(false);
    }
  };

  const iniciarEdicao = (hotel) => {
    setHotelEmEdicao(hotel);
    setForm({
      nome: hotel.nome,
      endereco: hotel.endereco,
      cidade: hotel.cidade,
      estado: hotel.estado,
      preco_base: String(hotel.preco_base),
      reputacao: Number(hotel.reputacao),
      qualidade: hotel.qualidade,
      servicos: Array.isArray(hotel.servicos) ? hotel.servicos : [],
      foto_url: hotel.foto_url || ''
    });
    setErros({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setHotelEmEdicao(null);
    setForm(FORM_VAZIO);
    setErros({});
  };

  const confirmarExclusao = (hotel) => {
    setExcluindoId(hotel.id_hotel);
    setShowConfirmarExclusao(true);
  };

  const excluirHotel = async () => {
    if (!excluindoId) return;
    setSalvando(true);
    try {
      await api.delete(`/hotels/${excluindoId}`, {
        headers: { 'x-user-id': String(usuarioId) }
      });
      setMeusHoteis((atuais) =>
        atuais.filter((h) => h.id_hotel !== excluindoId)
      );
      setFeedback({
        tipo: 'success',
        texto: 'Hotel excluido com sucesso.'
      });
    } catch (err) {
      setFeedback({
        tipo: 'danger',
        texto: 'Nao foi possivel excluir o hotel. Tente novamente.'
      });
    } finally {
      setSalvando(false);
      setShowConfirmarExclusao(false);
      setExcluindoId(null);
    }
  };

  const updateForm = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => {
      const proximo = { ...atual };
      delete proximo[campo];
      return proximo;
    });
  };

  const toggleServico = (servico) => {
    setForm((atual) => {
      const selecionados = atual.servicos.includes(servico)
        ? atual.servicos.filter((s) => s !== servico)
        : [...atual.servicos, servico];
      return { ...atual, servicos: selecionados };
    });
  };

  const precoExibicao = useMemo(() => {
    const preco = Number(String(form.preco_base).replace(/[^\d.,-]/g, '').replace(',', '.'));
    return Number.isFinite(preco) && preco > 0 ? formatterBRL.format(preco) : 'R$ 0,00';
  }, [form.preco_base]);

  return (
    <div className="cadastro-hotel-page">
      <header className="cadastro-hotel-topbar">
        <Container className="d-flex align-items-center justify-content-between">
          <Link to="/" className="cadastro-hotel-brand">
            <Hotel size={24} />
            <span>
              Hospeda<span className="cadastro-hotel-brand-plus">+</span>
            </span>
          </Link>
          <Button
            variant="link"
            className="cadastro-hotel-back"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={16} />
            Voltar ao site
          </Button>
        </Container>
      </header>

      <Container className="py-5">
        <Row className="g-4">
          <Col lg={5} xl={4}>
            <div className="cadastro-hotel-intro">
              <span className="cadastro-hotel-intro-tag">
                <SlidersHorizontal size={14} />
                Portal do Parceiro
              </span>
              <h1 className="cadastro-hotel-title">
                Cadastro e gestao de hoteis
              </h1>
              <p className="cadastro-hotel-subtitle">
                Cadastre seu hotel em minutos e libere o assistente IA para
                responder perguntas sobre seus proprios estabelecimentos,
                com isolamento total por usuario.
              </p>

              <ul className="cadastro-hotel-steps">
                <li>
                  <span className="cadastro-hotel-step-num">1</span>
                  <div>
                    <strong>Dados do hotel</strong>
                    <small>Nome, localidade, preco e foto.</small>
                  </div>
                </li>
                <li>
                  <span className="cadastro-hotel-step-num">2</span>
                  <div>
                    <strong>Perfil e servicos</strong>
                    <small>Reputacao, qualidade e comodidades.</small>
                  </div>
                </li>
                <li>
                  <span className="cadastro-hotel-step-num">3</span>
                  <div>
                    <strong>Assistente IA liberado</strong>
                    <small>Consultas restritas aos seus hoteis.</small>
                  </div>
                </li>
              </ul>

              {!sessaoValida && (
                <Alert variant="warning" className="cadastro-hotel-session-alert">
                  <div className="d-flex align-items-start gap-2">
                    <KeyRound size={18} className="mt-1 flex-shrink-0" />
                    <div>
                      <strong>Voce nao esta logado.</strong>
                      <div className="small">
                        Faca login para salvar seus hoteis com o seu
                        usuario. Os dados ficam vinculados a sua conta.
                      </div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 mt-3">
                    <Button
                      size="sm"
                      className="rounded-pill px-4 fw-semibold"
                      style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
                      onClick={() => navigate('/login')}
                    >
                      Fazer login
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      className="rounded-pill px-4 fw-semibold"
                      onClick={() => navigate('/login')}
                    >
                      Criar conta
                    </Button>
                  </div>
                </Alert>
              )}
            </div>
          </Col>

          <Col lg={7} xl={8}>
            {feedback && (
              <Alert
                variant={feedback.tipo}
                dismissible
                onClose={() => setFeedback(null)}
                className="cadastro-hotel-feedback"
              >
                {feedback.texto}
              </Alert>
            )}

            <Card className="cadastro-hotel-card border-0 shadow-sm rounded-4 mb-5">
              <Card.Body className="p-4 p-md-5">
                <div className="cadastro-hotel-card-head">
                  <div className="cadastro-hotel-card-icon">
                    {hotelEmEdicao ? <Pencil size={20} /> : <Plus size={20} />}
                  </div>
                  <div>
                    <h2 className="cadastro-hotel-card-title">
                      {hotelEmEdicao
                        ? `Editar: ${hotelEmEdicao.nome}`
                        : 'Cadastrar novo hotel'}
                    </h2>
                    <p className="cadastro-hotel-card-subtitle mb-0">
                      Campos marcados com * sao obrigatorios.
                    </p>
                  </div>
                </div>

                <Form onSubmit={handleSubmit} noValidate>
                  {/* Nome do Hotel */}
                  <Form.Group className="mb-4">
                    <Form.Label className="cadastro-hotel-label">
                      Nome do Hotel <span className="text-danger">*</span>
                    </Form.Label>
                    <div className="cadastro-hotel-input-wrap">
                      <Building2 size={18} className="cadastro-hotel-input-icon" />
                      <Form.Control
                        type="text"
                        placeholder="Ex.: Hotel Costa do Sol"
                        value={form.nome}
                        onChange={(e) => updateForm('nome', e.target.value)}
                        isInvalid={Boolean(erros.nome)}
                        disabled={!sessaoValida}
                      />
                      <Form.Control.Feedback type="invalid">
                        {erros.nome}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>

                  {/* URL da Foto */}
                  <Form.Group className="mb-4">
                    <Form.Label className="cadastro-hotel-label">
                      URL da Foto do Hotel
                    </Form.Label>
                    <div className="cadastro-hotel-input-wrap">
                      <Image size={18} className="cadastro-hotel-input-icon" />
                      <Form.Control
                        type="url"
                        placeholder="https://exemplo.com/imagem-do-hotel.jpg"
                        value={form.foto_url}
                        onChange={(e) => updateForm('foto_url', e.target.value)}
                        disabled={!sessaoValida}
                      />
                    </div>
                    {form.foto_url && (
                      <div className="mt-2 text-center">
                        <img
                          src={form.foto_url}
                          alt="Pré-visualização do hotel"
                          className="img-thumbnail rounded-3"
                          style={{ maxHeight: '150px', objectFit: 'cover' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                    )}
                  </Form.Group>

                  {/* Localidade */}
                  <Form.Group className="mb-4">
                    <Form.Label className="cadastro-hotel-label">
                      <MapPin size={15} className="me-1" />
                      Localidade <span className="text-danger">*</span>
                    </Form.Label>
                    <Row className="g-2">
                      <Col xs={12}>
                        <Form.Control
                          type="text"
                          placeholder="Endereco (rua, numero)"
                          value={form.endereco}
                          onChange={(e) => updateForm('endereco', e.target.value)}
                          isInvalid={Boolean(erros.endereco)}
                          disabled={!sessaoValida}
                        />
                        <Form.Control.Feedback type="invalid">
                          {erros.endereco}
                        </Form.Control.Feedback>
                      </Col>
                      <Col md={8} xs={12}>
                        <Form.Control
                          type="text"
                          placeholder="Cidade"
                          value={form.cidade}
                          onChange={(e) => updateForm('cidade', e.target.value)}
                          isInvalid={Boolean(erros.cidade)}
                          disabled={!sessaoValida}
                        />
                        <Form.Control.Feedback type="invalid">
                          {erros.cidade}
                        </Form.Control.Feedback>
                      </Col>
                      <Col md={4} xs={12}>
                        <Form.Control
                          type="text"
                          placeholder="UF (ex.: CE)"
                          maxLength={2}
                          value={form.estado}
                          onChange={(e) =>
                            updateForm('estado', e.target.value.toUpperCase())
                          }
                          isInvalid={Boolean(erros.estado)}
                          disabled={!sessaoValida}
                        />
                        <Form.Control.Feedback type="invalid">
                          {erros.estado}
                        </Form.Control.Feedback>
                      </Col>
                    </Row>
                  </Form.Group>

                  <Row className="g-3 mb-4">
                    {/* Preco Base */}
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="cadastro-hotel-label">
                          <DollarSign size={15} className="me-1" />
                          Preco Base (noite) <span className="text-danger">*</span>
                        </Form.Label>
                        <div className="cadastro-hotel-input-wrap">
                          <Form.Control
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="289,90"
                            value={form.preco_base}
                            onChange={(e) =>
                              updateForm('preco_base', e.target.value)
                            }
                            isInvalid={Boolean(erros.preco_base)}
                            disabled={!sessaoValida}
                          />
                          <Form.Control.Feedback type="invalid">
                            {erros.preco_base}
                          </Form.Control.Feedback>
                        </div>
                        <small className="text-muted cadastro-hotel-preco-preview">
                          Preco formatado: {precoExibicao}
                        </small>
                      </Form.Group>
                    </Col>

                    {/* Qualidade */}
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="cadastro-hotel-label">
                          Qualidade <span className="text-danger">*</span>
                        </Form.Label>
                        <Form.Select
                          value={form.qualidade}
                          onChange={(e) =>
                            updateForm('qualidade', e.target.value)
                          }
                          isInvalid={Boolean(erros.qualidade)}
                          disabled={!sessaoValida}
                        >
                          {QUALIDADES.map((q) => (
                            <option key={q} value={q}>
                              {q}
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">
                          {erros.qualidade}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>

                    {/* Reputacao */}
                    <Col md={4}>
                      <Form.Group>
                        <Form.Label className="cadastro-hotel-label">
                          Reputacao <span className="text-danger">*</span>
                        </Form.Label>
                        <div className="cadastro-hotel-stars">
                          {[1, 2, 3, 4, 5].map((nota) => (
                            <button
                              key={nota}
                              type="button"
                              className="cadastro-hotel-star-btn"
                              onClick={() => updateForm('reputacao', nota)}
                              disabled={!sessaoValida}
                              aria-label={`Reputacao ${nota} estrela${nota > 1 ? 's' : ''}`}
                              title={`${nota} estrela${nota > 1 ? 's' : ''}`}
                            >
                              <Star
                                size={26}
                                className={
                                  nota <= Number(form.reputacao)
                                    ? 'cadastro-hotel-star-filled'
                                    : 'cadastro-hotel-star-empty'
                                }
                              />
                            </button>
                          ))}
                        </div>
                        <Form.Control.Feedback type="invalid">
                          {erros.reputacao}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  {/* Servicos */}
                  <Form.Group className="mb-4">
                    <Form.Label className="cadastro-hotel-label">
                      <ListChecks size={15} className="me-1" />
                      Servicos Oferecidos <span className="text-danger">*</span>
                    </Form.Label>
                    <div className="cadastro-hotel-tags">
                      {SERVICOS_DISPONIVEIS.map((servico) => {
                        const ativo = form.servicos.includes(servico);
                        return (
                          <button
                            key={servico}
                            type="button"
                            className={`cadastro-hotel-tag ${
                              ativo ? 'cadastro-hotel-tag-active' : ''
                            }`}
                            onClick={() => toggleServico(servico)}
                            disabled={!sessaoValida}
                            aria-pressed={ativo}
                          >
                            {ativo && <CheckCircle2 size={14} />}
                            {servico}
                          </button>
                        );
                      })}
                    </div>
                    {erros.servicos && (
                      <Form.Text className="text-danger">
                        {erros.servicos}
                      </Form.Text>
                    )}
                  </Form.Group>

                  <div className="d-flex gap-2 mt-4">
                    {hotelEmEdicao && (
                      <Button
                        variant="outline-secondary"
                        className="rounded-pill px-4 fw-semibold"
                        onClick={cancelarEdicao}
                      >
                        Cancelar edicao
                      </Button>
                    )}
                    <Button
                      type="submit"
                      disabled={salvando || !sessaoValida}
                      className="rounded-pill px-5 py-2 fw-bold flex-grow-1"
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
                          Salvando...
                        </>
                      ) : (
                        <>
                          <Save size={18} className="me-2" />
                          {hotelEmEdicao ? 'Salvar alteracoes' : 'Cadastrar hotel'}
                        </>
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>

            {/* Gestao: meus hoteis */}
            <div className="cadastro-hotel-gerenciar">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="cadastro-hotel-list-title mb-0">
                  Meus hoteis
                  <Badge bg="secondary" className="ms-2 rounded-pill">
                    {meusHoteis.length}
                  </Badge>
                </h2>
                {sessaoValida && (
                  <Button
                    variant="link"
                    className="p-0 text-decoration-none fw-semibold"
                    style={{ color: '#0284c7' }}
                    onClick={carregarMeusHoteis}
                  >
                    Atualizar lista
                  </Button>
                )}
              </div>

              {isLoading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="text-muted mt-2 mb-0">Carregando seus hoteis...</p>
                </div>
              ) : !sessaoValida ? (
                <Card className="border-0 shadow-sm rounded-4">
                  <Card.Body className="text-center py-5">
                    <KeyRound size={36} className="text-muted mb-2" />
                    <p className="text-muted mb-1">
                      Faca login para ver e gerenciar os hoteis vinculados a
                      sua conta.
                    </p>
                    <Button
                      variant="dark"
                      className="rounded-pill px-4 mt-2 fw-semibold"
                      style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
                      onClick={() => navigate('/login')}
                    >
                      Entrar
                    </Button>
                  </Card.Body>
                </Card>
              ) : meusHoteis.length === 0 ? (
                <Card className="border-0 shadow-sm rounded-4">
                  <Card.Body className="text-center py-5">
                    <Hotel size={36} className="text-muted mb-2" />
                    <p className="text-muted mb-0">
                      Nenhum hotel cadastrado ainda. Preencha o formulario
                      acima para comecar.
                    </p>
                  </Card.Body>
                </Card>
              ) : (
                <Row className="g-3">
                  {meusHoteis.map((hotel) => (
                    <Col md={6} key={hotel.id_hotel}>
                      <Card className="cadastro-hotel-item h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                        {hotel.foto_url && (
                          <Card.Img
                            variant="top"
                            src={hotel.foto_url}
                            alt={hotel.nome}
                            style={{ height: '160px', objectFit: 'cover' }}
                          />
                        )}
                        <Card.Body className="p-4">
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div>
                              <h6 className="fw-bold text-dark mb-1">
                                {hotel.nome}
                              </h6>
                              <p className="text-muted small mb-2">
                                {hotel.cidade} - {hotel.estado}
                              </p>
                            </div>
                            <Badge
                              pill
                              className="cadastro-hotel-quality"
                              style={{ backgroundColor: '#eef4f8', color: '#095c7c' }}
                            >
                              {hotel.qualidade}
                            </Badge>
                          </div>

                          <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
                            <span className="cadastro-hotel-item-meta">
                              <DollarSign size={13} />
                              {formatterBRL.format(Number(hotel.preco_base))}
                            </span>
                            <span className="cadastro-hotel-item-meta">
                              <Star size={13} className="text-warning" />
                              {hotel.reputacao}/5
                            </span>
                          </div>

                          <div className="d-flex flex-wrap gap-1 mb-3">
                            {(hotel.servicos || []).slice(0, 5).map((s) => (
                              <Badge
                                key={s}
                                bg="light"
                                text="secondary"
                                className="border fw-normal"
                              >
                                {s}
                              </Badge>
                            ))}
                          </div>

                          <div className="d-flex gap-2">
                            <Button
                              variant="outline-primary"
                              size="sm"
                              className="flex-grow-1 rounded-pill fw-semibold"
                              style={{ color: '#0284c7', borderColor: '#0284c7' }}
                              onClick={() => iniciarEdicao(hotel)}
                            >
                              <Pencil size={14} className="me-1" />
                              Editar
                            </Button>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              className="flex-grow-1 rounded-pill fw-semibold"
                              onClick={() => confirmarExclusao(hotel)}
                            >
                              <Trash2 size={14} className="me-1" />
                              Excluir
                            </Button>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </div>
          </Col>
        </Row>
      </Container>

      {/* Confirmacao de exclusao */}
      <Modal
        show={showConfirmarExclusao}
        onHide={() => setShowConfirmarExclusao(false)}
        centered
      >
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="fs-5 fw-bold">Excluir hotel</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0">
            Tem certeza que deseja excluir este hotel da sua conta? Essa
            acao nao pode ser desfeita.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowConfirmarExclusao(false)}
          >
            Cancelar
          </Button>
          <Button variant="danger" onClick={excluirHotel}>
            Excluir
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
  
}
 