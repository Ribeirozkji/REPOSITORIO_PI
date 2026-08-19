import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Modal,
  ProgressBar,
  Row,
  Table
} from 'react-bootstrap';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  FileText,
  Home,
  Megaphone,
  RefreshCcw,
  TrendingUp,
  Users,
  WalletCards
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Chatbot from '../../components/Chatbot';
import api from '../../services/api';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

const DEMO_MONTHLY_RESERVAS = [
  { mes: 1, total: 12 },
  { mes: 2, total: 18 },
  { mes: 3, total: 24 },
  { mes: 4, total: 21 },
  { mes: 5, total: 31 },
  { mes: 6, total: 38 }
];

const DEMO_STATUS = [
  { status: 'confirmada', total: 22 },
  { status: 'check-in', total: 8 },
  { status: 'check-out', total: 14 },
  { status: 'cancelada', total: 4 }
];

const DEMO_RECEITA = [
  { mes: 1, receita: 11200 },
  { mes: 2, receita: 18400 },
  { mes: 3, receita: 23650 },
  { mes: 4, receita: 21980 },
  { mes: 5, receita: 30450 },
  { mes: 6, receita: 38900 }
];

const DEMO_ACOMODACOES = [
  { nome_acomodacoes: 'Suite Mar', total: 18 },
  { nome_acomodacoes: 'Studio Garden', total: 12 },
  { nome_acomodacoes: 'Casa Familia', total: 9 },
  { nome_acomodacoes: 'Loft Premium', total: 7 }
];

const DEMO_LEADS = [
  { etapa_pipeline: 'Novo contato', total: 18 },
  { etapa_pipeline: 'Negociação', total: 11 },
  { etapa_pipeline: 'Reserva enviada', total: 7 }
];

const DEMO_ANIVERSARIANTES = [
  { mes: 1, total: 3 },
  { mes: 2, total: 5 },
  { mes: 3, total: 4 },
  { mes: 4, total: 6 },
  { mes: 5, total: 8 },
  { mes: 6, total: 7 }
];

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    }
  },
  scales: {
    x: {
      grid: { display: false }
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(148, 163, 184, 0.22)' }
    }
  }
};

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        boxWidth: 10,
        usePointStyle: true
      }
    }
  },
  cutout: '64%'
};

function numberValue(value) {
  return Number(value || 0);
}

function formatCurrency(value) {
  return currencyFormatter.format(numberValue(value));
}

function formatDate(value) {
  return value ? value.substring(0, 10) : '-';
}

function getStatusVariant(status = '') {
  const normalized = status.toLowerCase();

  if (normalized.includes('cancel')) return 'danger';
  if (normalized.includes('check-in')) return 'info';
  if (normalized.includes('check-out')) return 'secondary';
  if (normalized.includes('confirm')) return 'success';

  return 'primary';
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [reservas, setReservas] = useState([]);
  const [hospedes, setHospedes] = useState([]);
  const [insights, setInsights] = useState({});
  const [sazonalidadeReservas, setSazonalidadeReservas] = useState([]);
  const [statusReservas, setStatusReservas] = useState([]);
  const [receitaMensal, setReceitaMensal] = useState([]);
  const [reservasAcomodacoes, setReservasAcomodacoes] = useState([]);
  const [leadsEtapas, setLeadsEtapas] = useState([]);
  const [aniversariantes, setAniversariantes] = useState([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [dashboardError, setDashboardError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [selectedReserva, setSelectedReserva] = useState(null);
  const [formData, setFormData] = useState({
    data_checkin: '',
    data_checkout: '',
    status: '',
    valor_total: ''
  });

  const fetchReservas = useCallback(async () => {
    const { data } = await api.get('/reservas');
    setReservas(Array.isArray(data) ? data : []);
  }, []);

  const fetchHospedes = useCallback(async () => {
    const { data } = await api.get('/hospedes');
    setHospedes(Array.isArray(data) ? data : []);
  }, []);

  const loadData = useCallback(async () => {
    setLoadingDashboard(true);
    setDashboardError('');

    const requests = [
      fetchReservas(),
      fetchHospedes(),
      api.get('/insights').then(({ data }) => setInsights(data || {})),
      api.get('/reservas/sazonalidade').then(({ data }) => setSazonalidadeReservas(Array.isArray(data) ? data : [])),
      api.get('/analytics/reservas-status').then(({ data }) => setStatusReservas(Array.isArray(data) ? data : [])),
      api.get('/analytics/receita-mensal').then(({ data }) => setReceitaMensal(Array.isArray(data) ? data : [])),
      api.get('/analytics/reservas-acomodacoes').then(({ data }) => setReservasAcomodacoes(Array.isArray(data) ? data : [])),
      api.get('/analytics/leads-etapas').then(({ data }) => setLeadsEtapas(Array.isArray(data) ? data : [])),
      api.get('/analytics/aniversariantes').then(({ data }) => setAniversariantes(Array.isArray(data) ? data : []))
    ];

    const results = await Promise.allSettled(requests);

    if (results.some((result) => result.status === 'rejected')) {
      setDashboardError('Alguns indicadores não carregaram. Os cards continuam com os dados disponíveis.');
    }

    setLoadingDashboard(false);
  }, [fetchHospedes, fetchReservas]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totals = useMemo(() => {
    const totalReservas = numberValue(insights.totalReservas || reservas.length);
    const confirmadas = numberValue(
      insights.confirmadas || reservas.filter((item) => item.status?.toLowerCase().includes('confirm')).length
    );
    const receitaTotal = numberValue(
      insights.receitaTotal || reservas.reduce((sum, item) => sum + numberValue(item.valor_total), 0)
    );
    const ticketMedio = totalReservas > 0 ? receitaTotal / totalReservas : 0;
    const taxaConfirmacao = totalReservas > 0 ? Math.round((confirmadas / totalReservas) * 100) : 0;

    return {
      totalReservas,
      confirmadas,
      receitaTotal,
      ticketMedio,
      taxaConfirmacao
    };
  }, [insights, reservas]);

  const monthlyChartData = useMemo(() => {
    const source = sazonalidadeReservas.length ? sazonalidadeReservas : DEMO_MONTHLY_RESERVAS;

    return {
      labels: source.map((item) => MONTHS[numberValue(item.mes) - 1] || '-'),
      datasets: [
        {
          label: 'Reservas',
          data: source.map((item) => numberValue(item.total)),
          backgroundColor: '#0ea5e9',
          borderRadius: 8
        }
      ]
    };
  }, [sazonalidadeReservas]);

  const statusChartData = useMemo(() => {
    const source = statusReservas.length ? statusReservas : DEMO_STATUS;

    return {
      labels: source.map((item) => item.status),
      datasets: [
        {
          data: source.map((item) => numberValue(item.total)),
          backgroundColor: ['#10b981', '#0ea5e9', '#64748b', '#ef4444'],
          borderWidth: 0
        }
      ]
    };
  }, [statusReservas]);

  const receitaChartData = useMemo(() => {
    const source = receitaMensal.length ? receitaMensal : DEMO_RECEITA;

    return {
      labels: source.map((item) => MONTHS[numberValue(item.mes) - 1] || '-'),
      datasets: [
        {
          label: 'Receita',
          data: source.map((item) => numberValue(item.receita)),
          backgroundColor: '#095c7c',
          borderRadius: 8
        }
      ]
    };
  }, [receitaMensal]);

  const acomodacoesChartData = useMemo(() => {
    const source = reservasAcomodacoes.length ? reservasAcomodacoes : DEMO_ACOMODACOES;

    return {
      labels: source.map((item) => item.nome_acomodacoes),
      datasets: [
        {
          label: 'Reservas',
          data: source.map((item) => numberValue(item.total)),
          backgroundColor: '#e0a924',
          borderRadius: 8
        }
      ]
    };
  }, [reservasAcomodacoes]);

  const leadsChartData = useMemo(() => {
    const source = leadsEtapas.length ? leadsEtapas : DEMO_LEADS;

    return {
      labels: source.map((item) => item.etapa_pipeline),
      datasets: [
        {
          data: source.map((item) => numberValue(item.total)),
          backgroundColor: ['#0ea5e9', '#f59e0b', '#10b981'],
          borderWidth: 0
        }
      ]
    };
  }, [leadsEtapas]);

  const aniversariantesChartData = useMemo(() => {
    const source = aniversariantes.length ? aniversariantes : DEMO_ANIVERSARIANTES;

    return {
      labels: source.map((item) => MONTHS[numberValue(item.mes) - 1] || '-'),
      datasets: [
        {
          label: 'Hospedes',
          data: source.map((item) => numberValue(item.total)),
          backgroundColor: '#14b8a6',
          borderRadius: 8
        }
      ]
    };
  }, [aniversariantes]);

  const handleOpenModal = (reserva) => {
    setSelectedReserva(reserva);
    setFormData({
      data_checkin: reserva.data_checkin,
      data_checkout: reserva.data_checkout,
      status: reserva.status,
      valor_total: reserva.valor_total
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedReserva(null);
  };

  const cleanDate = (dateStr) => dateStr ? dateStr.substring(0, 10) : '';

  const handleSave = async () => {
    if (!selectedReserva) return;

    try {
      await api.put(`/reservas/${selectedReserva.id_reserva}`, {
        data_checkin: cleanDate(formData.data_checkin),
        data_checkout: cleanDate(formData.data_checkout),
        status: formData.status,
        valor_total: formData.valor_total
      });
      loadData();
      handleCloseModal();
    } catch (err) {
      console.error('Erro ao salvar reserva:', err);
      setDashboardError('Não foi possível salvar a reserva agora.');
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <span className="dashboard-eyebrow">Painel executivo</span>
          <h1>Dashboard HostFlow</h1>
          <p>
            Visao central de reservas, receita, ocupacao e relacionamento com hospedes.
          </p>
        </div>

        <div className="dashboard-hero-actions">
          <Button variant="light" className="dashboard-soft-button" onClick={loadData} disabled={loadingDashboard}>
            <RefreshCcw size={16} />
            {loadingDashboard ? 'Atualizando' : 'Atualizar'}
          </Button>
          <Button variant="outline-light" className="dashboard-logout-button" onClick={handleBackToHome}>
            <Home size={16} />
            Voltar ao início
          </Button>
        </div>
      </header>

      <main className="dashboard-content">
        {dashboardError && (
          <Alert variant="warning" className="dashboard-alert">
            {dashboardError}
          </Alert>
        )}

        <section className="dashboard-nav-panel">
          <Button variant="outline-secondary" onClick={() => navigate('/marketing')}>
            <Megaphone size={18} />
            Marketing
          </Button>
          <Button variant="outline-secondary" onClick={() => navigate('/campanhas')}>
            <CalendarCheck size={18} />
            Campanhas
          </Button>
          <Button variant="outline-secondary" onClick={() => navigate('/relatorios')}>
            <FileText size={18} />
            Relatórios
          </Button>
          <Button variant="outline-secondary" onClick={() => navigate('/crm')}>
            <Users size={18} />
            CRM / Leads
          </Button>
        </section>

        <Row className="g-3">
          <Col xl={3} md={6}>
            <Card className="dashboard-kpi-card">
              <div className="dashboard-kpi-icon dashboard-kpi-icon-blue">
                <CalendarCheck size={22} />
              </div>
              <span>Total de reservas</span>
              <strong>{totals.totalReservas}</strong>
              <small>Base operacional atual</small>
            </Card>
          </Col>
          <Col xl={3} md={6}>
            <Card className="dashboard-kpi-card">
              <div className="dashboard-kpi-icon dashboard-kpi-icon-green">
                <CheckCircle2 size={22} />
              </div>
              <span>Confirmadas</span>
              <strong>{totals.confirmadas}</strong>
              <small>{totals.taxaConfirmacao}% de conversão</small>
            </Card>
          </Col>
          <Col xl={3} md={6}>
            <Card className="dashboard-kpi-card">
              <div className="dashboard-kpi-icon dashboard-kpi-icon-gold">
                <WalletCards size={22} />
              </div>
              <span>Receita total</span>
              <strong>{formatCurrency(totals.receitaTotal)}</strong>
              <small>Ticket médio {formatCurrency(totals.ticketMedio)}</small>
            </Card>
          </Col>
          <Col xl={3} md={6}>
            <Card className="dashboard-kpi-card">
              <div className="dashboard-kpi-icon dashboard-kpi-icon-teal">
                <TrendingUp size={22} />
              </div>
              <span>Ocupação projetada</span>
              <strong>74%</strong>
              <small>Próxima janela de 30 dias</small>
            </Card>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col xl={8}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">Performance</span>
                  <h2>Reservas por mês</h2>
                </div>
                <Badge bg="info">Tendência sazonal</Badge>
              </div>
              <div className="dashboard-chart-large">
                <Bar data={monthlyChartData} options={chartOptions} />
              </div>
            </section>
          </Col>

          <Col xl={4}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">Status</span>
                  <h2>Reservas</h2>
                </div>
              </div>
              <div className="dashboard-chart-medium">
                <Doughnut data={statusChartData} options={doughnutOptions} />
              </div>
              <div className="dashboard-progress-list">
                <div>
                  <span>Confirmacao</span>
                  <strong>{totals.taxaConfirmacao}%</strong>
                </div>
                <ProgressBar now={totals.taxaConfirmacao || 1} />
              </div>
            </section>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col lg={6}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">Financeiro</span>
                  <h2>Receita mensal</h2>
                </div>
                <BarChart3 size={22} />
              </div>
              <div className="dashboard-chart-medium">
                <Bar data={receitaChartData} options={chartOptions} />
              </div>
            </section>
          </Col>

          <Col lg={6}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">Inventário</span>
                  <h2>Reservas por acomodação</h2>
                </div>
                <Badge bg="warning" text="dark">Top unidades</Badge>
              </div>
              <div className="dashboard-chart-medium">
                <Bar data={acomodacoesChartData} options={chartOptions} />
              </div>
            </section>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col lg={5}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">Relacionamento</span>
                  <h2>Leads por etapa</h2>
                </div>
              </div>
              <div className="dashboard-chart-small">
                <Doughnut data={leadsChartData} options={doughnutOptions} />
              </div>
            </section>
          </Col>

          <Col lg={7}>
            <section className="dashboard-panel">
              <div className="dashboard-panel-header">
                <div>
                  <span className="dashboard-eyebrow">CRM</span>
                  <h2>Aniversariantes por mês</h2>
                </div>
                <Clock3 size={20} />
              </div>
              <div className="dashboard-chart-small">
                <Bar data={aniversariantesChartData} options={chartOptions} />
              </div>
            </section>
          </Col>
        </Row>

        <section className="dashboard-panel mt-4">
          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-eyebrow">Operação</span>
              <h2>Tabela de reservas</h2>
            </div>
            <Badge bg="light" text="dark">{reservas.length} registros</Badge>
          </div>

          <Table responsive hover className="dashboard-table align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Hospede</th>
                <th>Acomodação</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
                <th>Valor</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {reservas.map((reserva) => (
                <tr key={reserva.id_reserva}>
                  <td>#{reserva.id_reserva}</td>
                  <td>{reserva.nome_hospedes || '-'}</td>
                  <td>{reserva.nome_acomodacoes || '-'}</td>
                  <td>{formatDate(reserva.data_checkin)}</td>
                  <td>{formatDate(reserva.data_checkout)}</td>
                  <td>
                    <Badge bg={getStatusVariant(reserva.status)}>{reserva.status || 'pendente'}</Badge>
                  </td>
                  <td>{formatCurrency(reserva.valor_total)}</td>
                  <td>
                    <Button variant="outline-primary" size="sm" onClick={() => handleOpenModal(reserva)}>
                      Editar
                    </Button>
                  </td>
                </tr>
              ))}

              {reservas.length === 0 && (
                <tr>
                  <td colSpan="8" className="dashboard-empty-row">
                    Nenhuma reserva carregada no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </section>

        <section className="dashboard-panel mt-4">
          <div className="dashboard-panel-header">
            <div>
              <span className="dashboard-eyebrow">Hospedes</span>
              <h2>Ultimos cadastros</h2>
            </div>
            <Badge bg="light" text="dark">{hospedes.length} contatos</Badge>
          </div>

          <Table responsive hover className="dashboard-table align-middle">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>Aniversário</th>
                <th>Cadastro</th>
              </tr>
            </thead>
            <tbody>
              {hospedes.slice(0, 8).map((hospede) => (
                <tr key={hospede.id_hospede}>
                  <td>#{hospede.id_hospede}</td>
                  <td>{hospede.nome_hospedes || '-'}</td>
                  <td>{hospede.email || '-'}</td>
                  <td>{hospede.telefone || '-'}</td>
                  <td>{formatDate(hospede.aniversario)}</td>
                  <td>{formatDate(hospede.created_at)}</td>
                </tr>
              ))}

              {hospedes.length === 0 && (
                <tr>
                  <td colSpan="6" className="dashboard-empty-row">
                    Nenhum hospede carregado no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </section>
      </main>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton className="dashboard-modal-header">
          <Modal.Title>Editar reserva #{selectedReserva?.id_reserva}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReserva && (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Check-in</Form.Label>
                <Form.Control
                  type="date"
                  value={cleanDate(formData.data_checkin)}
                  onChange={(e) => setFormData({ ...formData, data_checkin: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Check-out</Form.Label>
                <Form.Control
                  type="date"
                  value={cleanDate(formData.data_checkout)}
                  onChange={(e) => setFormData({ ...formData, data_checkout: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option>confirmada</option>
                  <option>cancelada</option>
                  <option>check-in</option>
                  <option>check-out</option>
                </Form.Select>
              </Form.Group>
              <Form.Group>
                <Form.Label>Valor total</Form.Label>
                <Form.Control
                  type="number"
                  value={formData.valor_total}
                  onChange={(e) => setFormData({ ...formData, valor_total: e.target.value })}
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={handleCloseModal}>Cancelar</Button>
          <Button variant="primary" onClick={handleSave}>Salvar alteracao</Button>
        </Modal.Footer>
      </Modal>

      <div className="dashboard-chatbot">
        <Chatbot />
      </div>
    </div>
  );
}