import React, { useState } from 'react';
import {
  Modal, Container, Row, Col, Button, Badge, Alert, Form
} from 'react-bootstrap';
import {
  Star, MapPin, Phone, Mail, Globe, Map, CreditCard, Landmark, QrCode
} from 'lucide-react';
import './HotelDetails.css';

export default function HotelDetails({ hotel, show, onHide, onReserve }) {
  const [selectedDate] = useState(null);
  const [fotoAtiva, setFotoAtiva] = useState(0);
  const [openCheckout, setOpenCheckout] = useState(false);

  if (!hotel) return null;

  const handleReservaClick = () => {
    setOpenCheckout(true);
  };

  const handleConfirmReserva = () => {
    if (onReserve) {
      onReserve(hotel, selectedDate);
    }
    onHide();
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" className="hotel-details-modal">
      <Modal.Header closeButton className="bg-light border-bottom">
        <Modal.Title className="fw-bold">
          {hotel.nome_acomodacoes}
          {hotel.rating && (
            <span className="ms-3">
              <Badge bg="warning" text="dark" className="d-inline-flex align-items-center gap-1">
                <Star size={13} />
                {hotel.rating}
              </Badge>
            </span>
          )}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-0">
        <Container fluid>
          {/* ── GALERIA DE FOTOS ── */}
          <div className="hotel-gallery bg-dark position-relative">
            <img
              src={hotel.fotos?.[fotoAtiva] || hotel.imagem_url}
              alt={`${hotel.nome_acomodacoes} - foto ${fotoAtiva + 1}`}
              className="w-100"
              style={{ height: '400px', objectFit: 'cover' }}
            />
            
            {/* Seletores de foto */}
            {hotel.fotos && hotel.fotos.length > 1 && (
              <div className="position-absolute bottom-0 start-0 end-0 p-3 d-flex gap-2 justify-content-center">
                {hotel.fotos.map((foto, idx) => (
                  <button
                    key={idx}
                    className={`hotel-foto-thumb ${fotoAtiva === idx ? 'active' : ''}`}
                    onClick={() => setFotoAtiva(idx)}
                    style={{
                      width: '60px',
                      height: '60px',
                      border: fotoAtiva === idx ? '3px solid #0284c7' : '2px solid rgba(255,255,255,0.5)',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      backgroundImage: `url(${foto})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      opacity: fotoAtiva === idx ? 1 : 0.7,
                      transition: 'all 0.2s'
                    }}
                  />
                ))}
              </div>
            )}

            {/* Indicador de foto */}
            <div className="position-absolute top-0 end-0 m-3 badge bg-dark bg-opacity-75">
              {fotoAtiva + 1} / {hotel.fotos?.length || 1}
            </div>
          </div>

          {/* ── INFORMAÇÕES PRINCIPAIS ── */}
          <div className="p-4 border-bottom">
            <Row className="g-3">
              <Col md={8}>
                <h5 className="fw-bold text-dark mb-2">Informações do Hotel</h5>
                <p className="text-muted mb-3 d-flex align-items-center gap-2">
                  <MapPin size={16} className="text-primary" />
                  <strong>{hotel.endereco}</strong>
                </p>

                {/* Tipo de hospedagem */}
                <Badge bg="light" text="dark" className="me-2 mb-2">
                  {hotel.tipo?.toUpperCase() || 'HOSPEDAGEM'}
                </Badge>

                {/* Características */}
                <div className="mb-3">
                  {hotel.caracteristicas?.map((char, idx) => (
                    <Badge key={idx} bg="light" text="secondary" className="me-2 mb-2">
                      {char}
                    </Badge>
                  ))}
                </div>
              </Col>

              <Col md={4} className="text-end">
                <div className="bg-light p-3 rounded">
                  <p className="text-muted small mb-1">Preço estimado por noite</p>
                  <h3 className="fw-bold text-success mb-3">R$ {hotel.preco_base}</h3>
                  <Button
                    variant="primary"
                    className="w-100 fw-bold"
                    onClick={handleReservaClick}
                    style={{ backgroundColor: '#0284c7', borderColor: '#0284c7' }}
                  >
                    Reservar Agora
                  </Button>
                </div>
              </Col>
            </Row>
          </div>

          {/* ── DESCRIÇÃO COMPLETA ── */}
          <div className="p-4 border-bottom">
            <h5 className="fw-bold text-dark mb-3">Descrição</h5>
            <div className="hotel-description text-muted" style={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem' }}>
              {hotel.descricao || 'Sem descrição disponível.'}
            </div>
          </div>

          {/* ── CONTATO ── */}
          <div className="p-4 border-bottom">
            <h5 className="fw-bold text-dark mb-3">Entre em contato</h5>
            <Row className="g-2">
              {hotel.telefone && (
                <Col md={6}>
                  <a href={`tel:${hotel.telefone}`} className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2">
                    <Phone size={15} /> {hotel.telefone}
                  </a>
                </Col>
              )}
              {hotel.email && (
                <Col md={6}>
                  <a href={`mailto:${hotel.email}`} className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2">
                    <Mail size={15} /> Email
                  </a>
                </Col>
              )}
              {hotel.website && (
                <Col md={6}>
                  <a href={hotel.website} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2">
                    <Globe size={15} /> Website
                  </a>
                </Col>
              )}
              <Col md={6}>
                <a href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary w-100 d-flex align-items-center justify-content-center gap-2">
                  <Map size={15} /> Ver no Mapa
                </a>
              </Col>
            </Row>
          </div>

          {/* ── MODAL DE CHECKOUT ── */}
          {openCheckout && (
            <div className="p-4 bg-light border-top">
              <Alert variant="info" className="mb-3">
                <strong>Dados da Reserva</strong> — Selecione as datas abaixo
              </Alert>

              <Form>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold">Check-in</Form.Label>
                      <Form.Control type="date" />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold">Check-out</Form.Label>
                      <Form.Control type="date" />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="my-4 p-3 bg-white rounded border">
                  <Row>
                    <Col md={6}>
                      <p className="text-muted mb-2">Preço por noite</p>
                      <h5 className="fw-bold mb-3">R$ {hotel.preco_base}</h5>
                    </Col>
                    <Col md={6} className="text-end">
                      <p className="text-muted mb-2">Total estimado</p>
                      <h5 className="fw-bold mb-3 text-success">R$ {hotel.preco_base * 3}</h5>
                      <small className="text-muted">(para 3 noites)</small>
                    </Col>
                  </Row>
                </div>

                {/* Formas de pagamento */}
                <div className="mb-3">
                  <Form.Label className="fw-bold">Forma de Pagamento</Form.Label>
                  <div className="d-flex gap-2 flex-wrap">
                    <Form.Check
                      type="radio"
                      name="payment"
                      id="card"
                      label={<span className="d-inline-flex align-items-center gap-1"><CreditCard size={15} /> Cartão de Crédito</span>}
                      defaultChecked
                    />
                    <Form.Check
                      type="radio"
                      name="payment"
                      id="debit"
                      label={<span className="d-inline-flex align-items-center gap-1"><Landmark size={15} /> Cartão de Débito</span>}
                    />
                    <Form.Check
                      type="radio"
                      name="payment"
                      id="pix"
                      label={<span className="d-inline-flex align-items-center gap-1"><QrCode size={15} /> Pix</span>}
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <Button
                    variant="secondary"
                    onClick={() => setOpenCheckout(false)}
                    className="flex-grow-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    variant="success"
                    onClick={handleConfirmReserva}
                    className="flex-grow-1 fw-bold"
                  >
                    Confirmar Reserva
                  </Button>
                </div>
              </Form>
            </div>
          )}
        </Container>
      </Modal.Body>

      <Modal.Footer className="bg-light border-top">
        <small className="text-muted">
          Endereço: {hotel.endereco}
        </small>
        <Button variant="secondary" onClick={onHide}>
          Fechar
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
