import React from 'react';
import { Badge, Button, Col, Row, Table } from 'react-bootstrap';
import {
  ArrowLeft,
  BarChart3,
  Mail,
  Megaphone,
  MessageCircle,
  MousePointerClick,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Marketing.css';

const channels = [
  { name: 'Instagram Ads', reach: '18.420', conversion: '8,4%', revenue: 'R$ 24.800', status: 'Ativo' },
  { name: 'Google Hotel Ads', reach: '12.760', conversion: '11,2%', revenue: 'R$ 31.650', status: 'Ativo' },
  { name: 'E-mail de fidelidade', reach: '4.920', conversion: '15,8%', revenue: 'R$ 18.230', status: 'Planejado' },
  { name: 'WhatsApp reativação', reach: '1.380', conversion: '21,5%', revenue: 'R$ 12.400', status: 'Teste' }
];

const opportunities = [
  'Pacote de baixa temporada para casais',
  'Oferta relâmpago para feriados regionais',
  'Recuperação de hóspedes que abandonaram reserva',
  'Campanha VIP para clientes recorrentes'
];

export default function Marketing() {
  const navigate = useNavigate();

  return (
    <main className="marketing-page">
      <section className="marketing-hero">
        <div>
          <span className="marketing-eyebrow">Centro de crescimento</span>
          <h1>Marketing</h1>
          <p>
            Visão demonstrativa dos canais que atraem hóspedes e aumentam reservas diretas.
          </p>
        </div>
        <Button variant="light" className="marketing-back-button" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} />
          Dashboard
        </Button>
      </section>

      <section className="marketing-content">
        <Row className="g-3">
          <Col lg={3} md={6}>
            <div className="marketing-metric-card">
              <Megaphone size={22} />
              <span>Alcance mensal</span>
              <strong>37.4k</strong>
              <small>+18% vs. mês anterior</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="marketing-metric-card">
              <MousePointerClick size={22} />
              <span>Taxa de clique</span>
              <strong>6,8%</strong>
              <small>Campanhas com melhor público</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="marketing-metric-card">
              <TrendingUp size={22} />
              <span>Reservas atribuídas</span>
              <strong>126</strong>
              <small>Direto dos canais pagos</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="marketing-metric-card">
              <BarChart3 size={22} />
              <span>Receita estimada</span>
              <strong>R$ 87k</strong>
              <small>Últimos 30 dias</small>
            </div>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col xl={8}>
            <section className="marketing-panel">
              <div className="marketing-panel-header">
                <div>
                  <span className="marketing-eyebrow">Performance</span>
                  <h2>Canais de aquisição</h2>
                </div>
                <Badge bg="info">Dados demonstrativos</Badge>
              </div>

              <Table responsive hover className="marketing-table align-middle">
                <thead>
                  <tr>
                    <th>Canal</th>
                    <th>Alcance</th>
                    <th>Conversão</th>
                    <th>Receita</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {channels.map((channel) => (
                    <tr key={channel.name}>
                      <td>{channel.name}</td>
                      <td>{channel.reach}</td>
                      <td>{channel.conversion}</td>
                      <td>{channel.revenue}</td>
                      <td>
                        <Badge bg={channel.status === 'Ativo' ? 'success' : 'secondary'}>{channel.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </section>
          </Col>

          <Col xl={4}>
            <section className="marketing-panel">
              <div className="marketing-panel-header">
                <div>
                  <span className="marketing-eyebrow">Oportunidades</span>
                  <h2>Próximas ações</h2>
                </div>
              </div>

              <div className="marketing-opportunity-list">
                {opportunities.map((item) => (
                  <div key={item}>
                    <span />
                    <p>{item}</p>
                  </div>
                ))}
              </div>
            </section>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col md={6}>
            <section className="marketing-channel-card">
              <Mail size={24} />
              <div>
                <h3>E-mail marketing</h3>
                <p>Fluxos de boas-vindas, pós-estadia e reativação de hóspedes recorrentes.</p>
              </div>
            </section>
          </Col>
          <Col md={6}>
            <section className="marketing-channel-card">
              <MessageCircle size={24} />
              <div>
                <h3>WhatsApp comercial</h3>
                <p>Disparos segmentados para leads quentes, aniversariantes e reservas pendentes.</p>
              </div>
            </section>
          </Col>
        </Row>
      </section>
    </main>
  );
}