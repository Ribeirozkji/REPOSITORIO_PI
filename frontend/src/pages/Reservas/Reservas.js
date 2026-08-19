import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function Reserva() {
  const [pousadas, setPousadas] = useState([]);
  const [acomodacoes, setAcomodacoes] = useState([]);
  const [selectedPousada, setSelectedPousada] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedAcomodacao, setSelectedAcomodacao] = useState(null);
  const [checkin, setCheckin] = useState('');
  const [checkout, setCheckout] = useState('');
  const [error, setError] = useState('');
  const [datasOcupadas, setDatasOcupadas] = useState([]); // Novo estado
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/pousadas')
      .then(res => setPousadas(res.data))
      .catch(err => console.error('Erro ao buscar pousadas', err));

    api.get('/acomodacoes')
      .then(res => setAcomodacoes(res.data))
      .catch(err => console.error('Erro ao buscar acomodações', err));
  }, []);

  useEffect(() => {
    if (selectedPousada) {
      api.get(`/acomodacoes?pousada_id=${selectedPousada}`)
        .then(res => setAcomodacoes(res.data))
        .catch(err => console.error('Erro ao buscar acomodações filtradas', err));
    } else {
      api.get('/acomodacoes')
        .then(res => setAcomodacoes(res.data))
        .catch(err => console.error('Erro ao buscar acomodações', err));
    }
  }, [selectedPousada]);

  const handleVerDetalhes = async (acomodacao) => {
    const hospede_id = localStorage.getItem('hospede_id');
    if (!hospede_id) {
      navigate('/cadastro-hospede');
    } else {
      try {
        const { data } = await api.get(`/reservas/ocupadas/${acomodacao.id_acomodacao}`);
        setDatasOcupadas(data);
      } catch (err) {
        console.error('Erro ao buscar datas ocupadas', err);
      }
      setSelectedAcomodacao(acomodacao);
      setShowModal(true);
    }
  };

  const handleConfirmarReserva = async () => {
    const hospede_id = localStorage.getItem('hospede_id');
    setError('');

    if (!checkin || !checkout) {
      setError('Selecione as datas para continuar.');
      return;
    }

    // Validacao de datas ocupadas
    const dataInvalida = datasOcupadas.some(d =>
      (checkin >= d.data_checkin && checkin <= d.data_checkout) ||
      (checkout >= d.data_checkin && checkout <= d.data_checkout) ||
      (checkin <= d.data_checkin && checkout >= d.data_checkout)
    );

    if (dataInvalida) {
      setError('Datas selecionadas já estão ocupadas. Escolha outras datas.');
      return;
    }

    try {
      await api.post('/reservas', {
        acomodacao_id: selectedAcomodacao.id_acomodacao,
        hospede_id,
        data_checkin: checkin,
        data_checkout: checkout
      });
      setShowModal(false);
      alert('Reserva concluída com sucesso!');
      localStorage.removeItem('hospede_id');
      navigate('/reserva');
    } catch (err) {
      console.error(err);
      setError('Erro ao registrar reserva.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem'
    }}>
      <div className="d-flex justify-content-end mb-3">
  <Button variant="outline-light" size="sm" onClick={() => {
    localStorage.removeItem('hospede_id');
    navigate('/');
  }}>
    Logout
  </Button>
</div>
      <Container>
        <h3 className="text-white mb-4">Escolha sua Acomodação</h3>

        <Form.Group className="mb-4">
          <Form.Label className="text-white">Selecione a Pousada (opcional)</Form.Label>
          <Form.Select
            value={selectedPousada}
            onChange={(e) => setSelectedPousada(e.target.value)}
          >
            <option value="">-- Mostrar todas --</option>
            {pousadas.map(p => (
              <option key={p.id_pousada} value={p.id_pousada}>
                {p.nome_pousadas}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Row>
          {acomodacoes.map(a => (
            <Col md={4} key={a.id_acomodacao} className="mb-4">
              <Card className="shadow-sm">
                {a.imagem_url && (
                  <Card.Img variant="top" src={a.imagem_url} style={{ height: '200px', objectFit: 'cover' }} />
                )}
                <Card.Body>
                  <Card.Title>{a.nome_acomodacoes}</Card.Title>
                  <Card.Text>{a.descricao}</Card.Text>
                  <Card.Text><strong>Capacidade:</strong> {a.capacidade} pessoas</Card.Text>
                  <Card.Text><strong>Preço:</strong> R$ {a.preco_base}/noite</Card.Text>
                  <div className="d-grid">
                    <Button variant="primary" onClick={() => handleVerDetalhes(a)}>
                      Ver detalhes
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton className="bg-primary text-white">
          <Modal.Title>Disponibilidade e Reserva</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          <p><strong>Acomodação:</strong> {selectedAcomodacao?.nome_acomodacoes}</p>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Data de Check-in</Form.Label>
              <Form.Control
                type="date"
                value={checkin}
                onChange={(e) => setCheckin(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Data de Check-out</Form.Label>
              <Form.Control
                type="date"
                value={checkout}
                onChange={(e) => setCheckout(e.target.value)}
              />
            </Form.Group>
          </Form>
          {datasOcupadas.length > 0 && (
            <div className="mt-3">
              <p><strong>Datas ocupadas:</strong></p>
              <ul>
                {datasOcupadas.map((d, idx) => (
                  <li key={idx}>{d.data_checkin.substring(0, 10)} até {d.data_checkout.substring(0, 10)}</li>
                ))}
              </ul>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button variant="success" onClick={handleConfirmarReserva}>Confirmar Reserva</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
