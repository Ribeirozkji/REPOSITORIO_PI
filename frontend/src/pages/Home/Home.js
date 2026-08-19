import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Row, Col, Card, Button, Form,
  Navbar, Nav, Badge, Alert, InputGroup, Spinner
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Star, Building2, Camera, Link2, Hotel as HotelIcon,
  CheckCircle2, AlertTriangle, Palmtree, Sun, Waves, Fish, TreePalm,
  Sailboat, ArrowRight, ShieldCheck, CalendarDays, LogIn, UserPlus
} from 'lucide-react';
import HotelDetails from '../../components/HotelDetails';
import HeaderComPerfil from '../../components/HeaderComPerfil';
import Footer from '../../components/layout/Footer';
import { fetchHotelsNearCoords, fetchHotelsByDestino, reversGeocode } from '../../services/hotelService';
// ALTERADO: removida a importacao da API mundial externa
// (worldwideHotelsService) - a Home passa a usar apenas o banco local.
import { useAuth } from '../../contexts/AuthContext';
import './Home.css';

// ============================================================================
// 1. CONFIGURAÇÕES
// ============================================================================

const HERO_IMAGE = "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1800&q=80";

// Destinos populares com iconografia lucide (politica zero emojis)
const DESTINOS_POPULARES = [
  { cidade: "Fortaleza", estado: "CE", Icone: Palmtree },
  { cidade: "Natal", estado: "RN", Icone: Sun },
  { cidade: "João Pessoa", estado: "PB", Icone: Waves },
  { cidade: "Porto de Galinhas", estado: "PE", Icone: Fish },
  { cidade: "Maceió", estado: "AL", Icone: TreePalm },
  { cidade: "Jericoacoara", estado: "CE", Icone: Sailboat },
];

// ============================================================================
// 2. SUBCOMPONENTES
// ============================================================================

function HeaderNavigation({ onNavigate, usuario }) {
  if (usuario) {
    return <HeaderComPerfil />;
  }

  // Scroll suave para as secoes da propria Home (sem href="#")
  const rolarPara = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Navbar bg="white" expand="lg" className="py-3 sticky-top shadow-sm border-bottom">
      <Container>
        <Navbar.Brand href="/" className="fw-bold text-dark d-flex align-items-center fs-4 home-brand">
          <span style={{ color: '#095c7c' }}>
            <Palmtree size={24} className="me-1" />
            Hospeda<span style={{ color: '#e0a924' }}>+</span>
          </span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar-nav" className="border-0 shadow-none" />
        <Navbar.Collapse id="main-navbar-nav" className="justify-content-between">
          <Nav className="mx-auto fw-semibold">
            <button type="button" className="nav-link px-3 text-secondary" onClick={() => rolarPara('acomodacoes')}>Acomodações</button>
            <button type="button" className="nav-link px-3 text-secondary" onClick={() => rolarPara('explorar')}>Explorar</button>
            <button type="button" className="nav-link px-3 text-secondary" onClick={() => rolarPara('ofertas')}>Ofertas Especiais</button>
          </Nav>
          <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">
            <Button
              variant="link"
              className="text-dark text-decoration-none fw-bold px-2 d-flex align-items-center gap-1"
              onClick={() => onNavigate('/login')}
            >
              <LogIn size={16} />
              Entrar
            </Button>
            <Button
              variant="dark"
              className="rounded-pill px-4 fw-semibold shadow-sm d-flex align-items-center gap-1"
              style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
              onClick={() => onNavigate('/cadastro-hotel')}
            >
              <UserPlus size={16} />
              Cadastrar Hotel
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

function SearchEngine({ filtro, setFiltro, dataEntrada, setDataEntrada, onExecutarBusca, onUsarLocalizacao, geoCarregando }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onExecutarBusca();
  };

  return (
    <Form onSubmit={handleSubmit} className="bg-white p-3 rounded-4 shadow border mx-auto" style={{ maxWidth: '960px' }}>
      <Row className="g-2 align-items-center m-0">
        {/* Campo de destino */}
        <Col xs={12} md={4} className="text-start ps-md-3 py-1 border-end">
          <Form.Group>
            <Form.Label className="small text-muted mb-1 fw-bold text-uppercase home-letter-spaced">Destino ou Nome</Form.Label>
            <InputGroup>
              <InputGroup.Text className="bg-transparent border-0 p-0 pe-2 text-muted">
                <Search size={16} />
              </InputGroup.Text>
              <Form.Control
                type="text"
                placeholder="Cidade, hotel ou pousada..."
                className="border-0 p-0 shadow-none fw-semibold text-dark bg-transparent"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
              />
            </InputGroup>
          </Form.Group>
        </Col>

        {/* Botão geolocalização */}
        <Col xs={12} md={3} className="text-start ps-md-3 py-1 border-end">
          <Form.Label className="small text-muted mb-1 fw-bold text-uppercase home-letter-spaced d-block">Minha Localização</Form.Label>
          <Button
            variant="link"
            className="p-0 text-decoration-none fw-semibold d-flex align-items-center gap-2"
            style={{ color: '#0284c7', fontSize: '0.95rem' }}
            onClick={onUsarLocalizacao}
            disabled={geoCarregando}
            type="button"
          >
            {geoCarregando ? (
              <><Spinner animation="border" size="sm" /> Localizando...</>
            ) : (
              <><MapPin size={16} /> Usar minha localização</>
            )}
          </Button>
        </Col>

        {/* Data de check-in */}
        <Col xs={12} md={3} className="text-start ps-md-4 py-1">
          <Form.Group>
            <Form.Label className="small text-muted mb-1 fw-bold text-uppercase home-letter-spaced">Check-in planejado</Form.Label>
            <div className="d-flex align-items-center gap-2">
              <CalendarDays size={16} className="text-muted" />
              <Form.Control
                type="date"
                className="border-0 p-0 shadow-none fw-semibold text-secondary bg-transparent"
                value={dataEntrada}
                onChange={(e) => setDataEntrada(e.target.value)}
              />
            </div>
          </Form.Group>
        </Col>

        {/* Botão buscar */}
        <Col xs={12} md={2} className="text-end py-1">
          <Button
            type="submit"
            variant="info"
            className="w-100 rounded-pill fw-bold text-white shadow-sm d-flex align-items-center justify-content-center gap-2 home-search-button"
            style={{ backgroundColor: '#0284c7', borderColor: '#0284c7' }}
          >
            <Search size={16} />
            Buscar
          </Button>
        </Col>
      </Row>
    </Form>
  );
}

function GridCardAcomodacao({ item, onVerMais }) {
  const tipoLabel = {
    hotel: 'Hotel',
    hostel: 'Hostel',
    motel: 'Motel',
    guest_house: 'Guest House',
    pousada: 'Pousada',
  }[item.tipo] || 'Hospedagem';

  return (
    <Col lg={4} md={6} sm={12} className="mb-4 d-flex align-items-stretch">
      <Card className="w-100 border-0 shadow-sm rounded-4 overflow-hidden bg-white d-flex flex-column position-relative home-hotel-card">

        {/* Badge tipo de acomodação */}
        <span
          className="position-absolute top-0 start-0 m-3 shadow-sm rounded-pill px-3 py-1 fw-bold small text-white d-flex align-items-center gap-1"
          style={{ zIndex: 5, backgroundColor: '#095c7c', fontSize: '0.7rem' }}
        >
          <Building2 size={12} />
          {tipoLabel}
        </span>

        {/* Badge rating */}
        {item.rating && (
          <span
            className="position-absolute top-0 end-0 m-3 shadow-sm rounded-pill px-3 py-1 fw-bold small bg-white text-dark d-flex align-items-center gap-1"
            style={{ zIndex: 5 }}
          >
            <Star size={12} className="text-warning" />
            {item.rating}
          </span>
        )}

        {/* Imagem */}
        <div className="position-relative" style={{ height: '220px', overflow: 'hidden', cursor: 'pointer' }}>
          <Card.Img
            variant="top"
            src={item.imagem_url}
            alt={item.nome_acomodacoes}
            style={{ objectFit: 'cover', width: '100%', height: '100%', transition: 'transform 0.5s ease' }}
            className="home-card-image"
            onClick={() => onVerMais(item)}
          />
        </div>

        <Card.Body className="d-flex flex-column p-4">
          <h5 className="fw-bold text-dark mb-1 text-truncate">{item.nome_acomodacoes}</h5>

          {/* Endereço */}
          <p className="text-muted small mb-3 d-flex align-items-start gap-1" style={{ display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            <MapPin size={14} className="flex-shrink-0 mt-1" />
            {item.endereco}
          </p>

          {/* Tags de características */}
          <div className="d-flex flex-wrap gap-1 mb-3">
            {item.caracteristicas.slice(0, 3).map((tag, i) => (
              <Badge key={i} bg="light" className="text-secondary border fw-normal" style={{ fontSize: '0.75rem' }}>{tag}</Badge>
            ))}
          </div>

          {/* Preço */}
          <div className="mb-3">
            <p className="text-muted small mb-1">Preço por noite</p>
            <h4 className="fw-bold text-success mb-0">R$ {item.preco_base}</h4>
          </div>

          {/* Botões */}
          <div className="d-flex gap-2 mt-auto">
            <Button
              variant="outline-primary"
              size="sm"
              className="flex-grow-1 rounded-pill fw-semibold d-flex align-items-center justify-content-center gap-1"
              style={{ color: '#0284c7', borderColor: '#0284c7' }}
              onClick={() => onVerMais(item)}
            >
              <Camera size={15} />
              Ver Mais
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-grow-1 rounded-pill fw-semibold d-flex align-items-center justify-content-center gap-1"
              style={{ backgroundColor: '#0284c7', borderColor: '#0284c7' }}
              onClick={() => onVerMais(item)}
            >
              <Link2 size={15} />
              Reservar
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );
}

function LoadingSkeleton() {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <Col lg={4} md={6} key={n} className="mb-4">
          <Card className="w-100 border-0 shadow-sm rounded-4 overflow-hidden p-3" style={{ minHeight: '400px' }}>
            <div className="bg-light rounded-3 w-100 mb-3 home-shimmer" style={{ height: '200px' }}></div>
            <div className="bg-light rounded home-skeleton-title mb-2 home-shimmer" style={{ height: '24px' }}></div>
            <div className="bg-light rounded w-100 mb-4 home-shimmer" style={{ height: '16px' }}></div>
            <div className="bg-light rounded home-skeleton-price mt-auto home-shimmer" style={{ height: '32px' }}></div>
          </Card>
        </Col>
      ))}
    </>
  );
}

function EmptyState({ termo, onReset }) {
  return (
    <Col xs={12} className="text-center py-5">
      <div className="p-5 bg-white rounded-4 shadow-sm border text-muted">
        <div className="mb-3">
          <HotelIcon size={44} className="text-muted" />
        </div>
        <p className="mb-2 fs-5 fw-bold text-dark">
          {termo
            ? `Nenhum hotel encontrado para "${termo}"`
            : 'Nenhum hotel disponível neste momento.'}
        </p>
        {/* ALTERADO: removida menção a "raio" (não se aplica ao banco local) */}
        <p className="mb-3 small">Tente outro destino, cadastre seus hotéis ou use sua localização.</p>
        <Button variant="outline-primary" className="rounded-pill px-4" onClick={onReset}>
          Limpar busca
        </Button>
      </div>
    </Col>
  );
}

// ============================================================================
// 3. COMPONENTE PRINCIPAL
// ============================================================================

export default function Home() {
  const navigate = useNavigate();
  const { usuario, usuarioId } = useAuth(); // ALTERADO: usa usuarioId (sessao local)

  const [listaFiltrada, setListaFiltrada]     = useState([]);
  const [termoPesquisa, setTermoPesquisa]     = useState('');
  const [dataEntrada, setDataEntrada]         = useState('');
  const [carregando, setCarregando]           = useState(false);
  const [geoCarregando, setGeoCarregando]     = useState(false);
  const [erroGlobal, setErroGlobal]           = useState(null);
  const [infoRegiao, setInfoRegiao]           = useState(null);
  const [totalEncontrado, setTotalEncontrado] = useState(null);
  const [hotelSelecionado, setHotelSelecionado] = useState(null);
  const [showHotelDetails, setShowHotelDetails] = useState(false);

  // ── Busca inicial: hoteis do BANCO LOCAL (vitrine do usuario logado) ──
  // ALTERADO: antes chamava a API externa via fetchHotelsByDestino('São Paulo').
  // Agora lista os hoteis cadastrados do usuario no banco local (/api/hotels).
  useEffect(() => {
    const buscarInicial = async () => {
      setCarregando(true);
      setErroGlobal(null);
      try {
        const { hoteis } = await fetchHotelsByDestino('', usuarioId);
        setListaFiltrada(hoteis);
        setTotalEncontrado(hoteis.length);
        setInfoRegiao(usuarioId ? 'Meus hotéis' : null);
      } catch (err) {
        setErroGlobal('Não foi possível carregar a vitrine inicial. Tente buscar um destino manualmente.');
      } finally {
        setCarregando(false);
      }
    };
    buscarInicial();
  }, [usuarioId]);

  // ── Handler: busca por destino/nome (BANCO LOCAL) ──
  // ALTERADO: removida a tentativa com a API Worldwide Hotels e o fallback
  // Overpass; agora filtra apenas o banco local via hotelService.
  const executarBuscaFiltro = useCallback(async () => {
    if (!termoPesquisa.trim()) {
      setErroGlobal('Digite um destino ou nome de hotel para buscar.');
      return;
    }

    setCarregando(true);
    setErroGlobal(null);
    setInfoRegiao(null);

    try {
      const { hoteis, cidadeEncontrada } = await fetchHotelsByDestino(termoPesquisa.trim(), usuarioId);

      setListaFiltrada(hoteis);
      setTotalEncontrado(hoteis.length);
      setInfoRegiao(cidadeEncontrada || termoPesquisa);

      if (hoteis.length === 0) {
        setErroGlobal(null); // EmptyState cuida disso
      }
    } catch (err) {
      setErroGlobal('Erro ao buscar hotéis. Verifique sua conexão e tente novamente.');
      setListaFiltrada([]);
    } finally {
      setCarregando(false);
    }
  }, [termoPesquisa, usuarioId]);

  // ── Handler: geolocalização (BANCO LOCAL) ──
  // ALTERADO: o banco local não tem coordenadas; o fluxo de geolocalização
  // lista os hoteis locais do usuario (mantendo a UI e o estado funcionais).
  const usarMinhaLocalizacao = useCallback(() => {
    if (!navigator.geolocation) {
      setErroGlobal('Seu navegador não suporta geolocalização. Tente buscar pelo nome da cidade.');
      return;
    }

    setGeoCarregando(true);
    setErroGlobal(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;

          // Busca hoteis locais (banco local)
          const hoteis = await fetchHotelsNearCoords(parseFloat(latitude), parseFloat(longitude), 8000, usuarioId);

          // Reverse geocoding local (rotulo generico, sem Nominatim externo)
          const nomeCidade = await reversGeocode(parseFloat(latitude), parseFloat(longitude));

          setListaFiltrada(hoteis);
          setTotalEncontrado(hoteis.length);
          setInfoRegiao(nomeCidade);
          setTermoPesquisa('');

          // Scroll suave para a vitrine
          setTimeout(() => {
            document.getElementById('acomodacoes')?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        } catch (err) {
          console.error('Erro na geolocalização:', err);
          setErroGlobal('Erro ao buscar hotéis na sua localização. Tente buscar pelo nome da cidade.');
        } finally {
          setGeoCarregando(false);
        }
      },
      (geoError) => {
        setGeoCarregando(false);
        const msgs = {
          1: 'Permissão de localização negada. Ative nas configurações do navegador e tente novamente.',
          2: 'Não foi possível determinar sua localização. Tente buscar pelo nome da cidade.',
          3: 'Tempo esgotado ao obter localização. Tente novamente.',
        };
        setErroGlobal(msgs[geoError.code] || 'Erro desconhecido ao obter localização.');
      },
      { timeout: 10000, enableHighAccuracy: false, maximumAge: 0 }
    );
  }, [usuarioId]);

  // ── Handler: resetar busca (BANCO LOCAL) ──
  const resetarBusca = useCallback(async () => {
    setTermoPesquisa('');
    setErroGlobal(null);
    setCarregando(true);
    try {
      const { hoteis } = await fetchHotelsByDestino('', usuarioId);
      setListaFiltrada(hoteis);
      setTotalEncontrado(hoteis.length);
      setInfoRegiao(usuarioId ? 'Meus hotéis' : null);
    } catch {
      setListaFiltrada([]);
    } finally {
      setCarregando(false);
    }
  }, [usuarioId]);

  // ── Handler: clicar em destino popular (BANCO LOCAL) ──
  // ALTERADO: filtra os hoteis locais cuja cidade corresponde ao destino.
  const buscarDestino = useCallback(async (cidade) => {
    setTermoPesquisa(cidade);
    setCarregando(true);
    setErroGlobal(null);
    try {
      const { hoteis, cidadeEncontrada } = await fetchHotelsByDestino(cidade, usuarioId);
      setListaFiltrada(hoteis);
      setTotalEncontrado(hoteis.length);
      setInfoRegiao(cidadeEncontrada || cidade);
      document.getElementById('acomodacoes')?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      setErroGlobal('Erro ao buscar hotéis. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  }, [usuarioId]);

  return (
    <div className="home-page">

      {/* 1. Barra de Navegação */}
      <HeaderNavigation onNavigate={navigate} usuario={usuario} />

      {/* 2. Alertas de Erro */}
      {erroGlobal && (
        <Container className="mt-3">
          <Alert variant="warning" onClose={() => setErroGlobal(null)} dismissible className="d-flex align-items-center gap-2">
            <AlertTriangle size={18} />
            {erroGlobal}
          </Alert>
        </Container>
      )}

      {/* 3. Hero Banner */}
      <div
        className="position-relative home-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.50), rgba(15, 23, 42, 0.60)), url('${HERO_IMAGE}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '110px 0',
        }}
      >
        <Container>
          {/* ALTERADO: removida a referencia externa "Dados OpenStreetMap / Reservas via Booking.com" */}
          <div className="mb-3">
            <span className="badge rounded-pill px-3 py-2 text-dark fw-semibold shadow-sm home-hero-badge d-inline-flex align-items-center gap-2">
              <Palmtree size={15} />
              Hotéis cadastrados · Dados do sistema · Reservas diretas
            </span>
          </div>

          <h1 className="display-4 fw-bold mb-3" style={{ letterSpacing: '-1px' }}>
            Encontre e reserve hotéis <span style={{ color: '#e0a924' }}>reais.</span>
          </h1>

          {/* ALTERADO: removida a menção a "via Booking.com" */}
          <p className="fs-5 mb-5 mx-auto home-hero-copy">
            Consulte os hotéis cadastrados na plataforma por cidade, nome ou sua localização.
          </p>

          {/* Motor de Busca */}
          <SearchEngine
            filtro={termoPesquisa}
            setFiltro={setTermoPesquisa}
            dataEntrada={dataEntrada}
            setDataEntrada={setDataEntrada}
            onExecutarBusca={executarBuscaFiltro}
            onUsarLocalizacao={usarMinhaLocalizacao}
            geoCarregando={geoCarregando}
          />

          <div className="d-flex flex-wrap justify-content-center gap-4 gap-md-5 mt-5 small fw-semibold text-uppercase home-stats">
            {/* ALTERADO: removido "Dados reais OpenStreetMap" */}
            <div className="d-flex align-items-center gap-2">
              <ShieldCheck size={16} />
              Hotéis cadastrados na plataforma
            </div>
            {/* ALTERADO: removido "Reservas diretas ou via Booking.com" */}
            <div className="d-flex align-items-center gap-2">
              <CheckCircle2 size={16} />
              Dados isolados por usuário
            </div>
            <div className="d-flex align-items-center gap-2">
              <MapPin size={16} />
              Geolocalização integrada
            </div>
          </div>
        </Container>
      </div>

      {/* 4. Vitrine de Hotéis */}
      <Container className="py-5" id="acomodacoes">
        <div className="mb-4">
          <span className="text-uppercase fw-bold small d-block mb-1 home-section-eyebrow" style={{ color: '#0284c7' }}>
            {infoRegiao ? `Resultados em: ${infoRegiao}` : 'Hotéis disponíveis'}
          </span>
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2">
            <h2 className="fw-bold text-dark m-0">
              {geoCarregando ? 'Buscando próximos a você...' : 'Hotéis encontrados'}
              {totalEncontrado !== null && !carregando && (
                <span className="fs-6 fw-normal text-muted ms-2">({totalEncontrado} encontrados)</span>
              )}
            </h2>
            {(termoPesquisa || infoRegiao) && !carregando && (
              <Button
                variant="link"
                className="p-0 text-decoration-none fw-bold d-flex align-items-center gap-1"
                style={{ color: '#0284c7' }}
                onClick={resetarBusca}
              >
                Limpar busca
                <ArrowRight size={15} />
              </Button>
            )}
          </div>
        </div>

        <Row className="g-4">
          {carregando || geoCarregando ? (
            <LoadingSkeleton />
          ) : listaFiltrada.length > 0 ? (
            listaFiltrada.map((item) => (
              <GridCardAcomodacao
                key={item.id_acomodacao}
                item={item}
                onVerMais={(hotel) => {
                  setHotelSelecionado(hotel);
                  setShowHotelDetails(true);
                }}
              />
            ))
          ) : (
            <EmptyState termo={termoPesquisa} onReset={resetarBusca} />
          )}
        </Row>
      </Container>

      {/* 5. Destinos Populares */}
      <div style={{ backgroundColor: '#eef4f8' }} className="py-5" id="explorar">
        <Container>
          <div className="mb-4">
            <span className="text-uppercase fw-bold small d-block mb-1 home-section-eyebrow" style={{ color: '#0284c7' }}>
              Destinos em Alta
            </span>
            <h2 className="fw-bold text-dark m-0">Explore o Brasil</h2>
          </div>

          <Row className="g-3">
            {DESTINOS_POPULARES.map((dest, index) => {
              const Icone = dest.Icone;
              return (
                <Col key={index} lg={2} md={4} sm={6} xs={6}>
                  <Card
                    className="border-0 shadow-sm p-3 rounded-4 bg-white h-100 text-start home-destino-card"
                    style={{ cursor: 'pointer' }}
                    onClick={() => buscarDestino(dest.cidade)}
                  >
                    <div className="mb-2">
                      <Icone size={26} className="home-destino-icon" />
                    </div>
                    <h6 className="fw-bold mb-1 text-dark text-truncate">{dest.cidade}</h6>
                    <span className="text-muted small d-block">{dest.estado}</span>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </Container>
      </div>

      {/* 6. CTA */}
      <Container className="my-5 py-2" id="ofertas">
        <div className="text-white text-center p-5 rounded-4 shadow" style={{ backgroundColor: '#095c7c' }}>
          <h2 className="fw-bold mb-3">Crie sua conta e acesse ofertas exclusivas</h2>
          <p className="mb-4 mx-auto home-cta-copy">
            Cadastre seus hoteis e consulte tudo com o assistente IA, com
            dados protegidos e isolados por usuario.
          </p>
          <Button
            variant="light"
            className="rounded-pill px-5 py-3 fw-bold shadow d-inline-flex align-items-center gap-2"
            style={{ color: '#095c7c' }}
            onClick={() => navigate('/cadastro-hotel')}
          >
            <UserPlus size={18} />
            Cadastrar meu hotel
          </Button>
        </div>
      </Container>

      {/* 7. Rodapé (institucional, rotas reais) */}
      <Footer />

      {/* 8. Modal de Detalhes do Hotel */}
      <HotelDetails
        hotel={hotelSelecionado}
        show={showHotelDetails}
        onHide={() => setShowHotelDetails(false)}
        onReserve={(hotel) => {
          alert(`Reserva de ${hotel.nome_acomodacoes} iniciada!`);
          setShowHotelDetails(false);
        }}
      />

    </div>
  );
}
