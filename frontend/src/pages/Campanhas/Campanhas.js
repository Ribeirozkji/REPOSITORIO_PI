import React from 'react';
import { Badge, Button, Col, ProgressBar, Row } from 'react-bootstrap';
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Send,
  Target,
  Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Campanhas.css';

const campaigns = [
  {
    title: 'Feriado de São João',
    audience: 'Famílias do Nordeste',
    channel: 'Instagram + WhatsApp',
    progress: 78,
    status: 'Em andamento',
    metric: '42 reservas previstas'
  },
  {
    title: 'Retorno de hóspedes VIP',
    audience: 'Clientes recorrentes',
    channel: 'E-mail',
    progress: 54,
    status: 'Segmentando',
    metric: 'R$ 18.600 em pipeline'
  },
  {
    title: 'Baixa temporada inteligente',
    audience: 'Casais e nômades digitais',
    channel: 'Google Ads',
    progress: 34,
    status: 'Planejada',
    metric: '11 ofertas aprovadas'
  }
];

const timeline = [
  { date: 'Hoje', title: 'Aprovar criativos finais', owner: 'Marketing' },
  { date: 'Amanhã', title: 'Enviar lista para WhatsApp', owner: 'Comercial' },
  { date: 'Sex', title: 'Revisar conversão por canal', owner: 'Gestão' }
];

export default function Campanhas() {
  const navigate = useNavigate();

  return (
    <main className="campaigns-page">
      <section className="campaigns-hero">
        <div>
          <span className="campaigns-eyebrow">Operação comercial</span>
          <h1>Campanhas</h1>
          <p>
            Planejamento visual de campanhas para captar reservas, reativar hóspedes e divulgar ofertas.
          </p>
        </div>
        <Button variant="light" className="campaigns-back-button" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} />
          Dashboard
        </Button>
      </section>

      <section className="campaigns-content">
        <Row className="g-3">
          <Col md={3} sm={6}>
            <div className="campaigns-stat-card">
              <Target size={22} />
              <span>Campanhas ativas</span>
              <strong>08</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="campaigns-stat-card">
              <Users size={22} />
              <span>Públicos criados</span>
              <strong>14</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="campaigns-stat-card">
              <Send size={22} />
              <span>Mensagens agendadas</span>
              <strong>2,8k</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="campaigns-stat-card">
              <CheckCircle2 size={22} />
              <span>Taxa de resposta</span>
              <strong>31%</strong>
            </div>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col xl={8}>
            <section className="campaigns-panel">
              <div className="campaigns-panel-header">
                <div>
                  <span className="campaigns-eyebrow">Pipeline</span>
                  <h2>Campanhas em destaque</h2>
                </div>
                <Badge bg="info">Demo</Badge>
              </div>

              <div className="campaigns-list">
                {campaigns.map((campaign) => (
                  <article className="campaigns-card" key={campaign.title}>
                    <div className="campaigns-card-main">
                      <div>
                        <h3>{campaign.title}</h3>
                        <p>{campaign.audience}</p>
                      </div>
                      <Badge bg={campaign.status === 'Em andamento' ? 'success' : 'secondary'}>
                        {campaign.status}
                      </Badge>
                    </div>
                    <div className="campaigns-card-meta">
                      <span>{campaign.channel}</span>
                      <strong>{campaign.metric}</strong>
                    </div>
                    <ProgressBar now={campaign.progress} label={`${campaign.progress}%`} />
                  </article>
                ))}
              </div>
            </section>
          </Col>

          <Col xl={4}>
            <section className="campaigns-panel">
              <div className="campaigns-panel-header">
                <div>
                  <span className="campaigns-eyebrow">Agenda</span>
                  <h2>Próximos passos</h2>
                </div>
                <CalendarDays size={22} />
              </div>

              <div className="campaigns-timeline">
                {timeline.map((item) => (
                  <div key={item.title}>
                    <span>{item.date}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.owner}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Col>
        </Row>

        <section className="campaigns-summary">
          <Clock3 size={24} />
          <div>
            <h2>Ritmo recomendado</h2>
            <p>
              Para a apresentação, esta tela mostra como o Hospeda+ poderia organizar campanhas por público,
              canal e previsão de receita.
            </p>
          </div>
        </section>
      </section>
    </main>
  );
}