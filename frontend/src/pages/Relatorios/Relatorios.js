import React from 'react';
import { Badge, Button, Col, ProgressBar, Row, Table } from 'react-bootstrap';
import {
  ArrowLeft,
  BarChart3,
  CalendarRange,
  Download,
  FileText,
  LineChart,
  Percent,
  WalletCards
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Relatorios.css';

const reports = [
  { title: 'Receita por acomodação', owner: 'Financeiro', period: 'Mensal', status: 'Pronto' },
  { title: 'Ocupação por período', owner: 'Operação', period: 'Semanal', status: 'Pronto' },
  { title: 'Origem das reservas', owner: 'Marketing', period: 'Mensal', status: 'Em revisão' },
  { title: 'Hóspedes recorrentes', owner: 'CRM', period: 'Trimestral', status: 'Pronto' }
];

const insights = [
  'O maior volume de reservas acontece entre quinta e domingo.',
  'Reservas diretas possuem ticket médio 18% maior que canais intermediados.',
  'Hóspedes recorrentes representam 32% da receita projetada.',
  'Campanhas de WhatsApp reduzem abandono de reserva em até 21%.'
];

export default function Relatorios() {
  const navigate = useNavigate();

  return (
    <main className="reports-page">
      <section className="reports-hero">
        <div>
          <span className="reports-eyebrow">Inteligência de gestão</span>
          <h1>Relatórios</h1>
          <p>
            Painel demonstrativo para acompanhar receita, ocupação e indicadores de performance.
          </p>
        </div>
        <Button variant="light" className="reports-back-button" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} />
          Dashboard
        </Button>
      </section>

      <section className="reports-content">
        <Row className="g-3">
          <Col lg={3} md={6}>
            <div className="reports-metric-card">
              <WalletCards size={22} />
              <span>Receita prevista</span>
              <strong>R$ 128k</strong>
              <small>Próximos 60 dias</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="reports-metric-card">
              <Percent size={22} />
              <span>Ocupação média</span>
              <strong>74%</strong>
              <small>Acima da meta interna</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="reports-metric-card">
              <CalendarRange size={22} />
              <span>Diárias vendidas</span>
              <strong>436</strong>
              <small>No período analisado</small>
            </div>
          </Col>
          <Col lg={3} md={6}>
            <div className="reports-metric-card">
              <LineChart size={22} />
              <span>Crescimento</span>
              <strong>+16%</strong>
              <small>Comparado ao mês anterior</small>
            </div>
          </Col>
        </Row>

        <Row className="g-4 mt-1">
          <Col xl={7}>
            <section className="reports-panel">
              <div className="reports-panel-header">
                <div>
                  <span className="reports-eyebrow">Biblioteca</span>
                  <h2>Relatórios salvos</h2>
                </div>
                <Badge bg="info">Demo</Badge>
              </div>

              <Table responsive hover className="reports-table align-middle">
                <thead>
                  <tr>
                    <th>Relatório</th>
                    <th>Área</th>
                    <th>Período</th>
                    <th>Status</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.title}>
                      <td>{report.title}</td>
                      <td>{report.owner}</td>
                      <td>{report.period}</td>
                      <td>
                        {report.status === 'Pronto' ? (
                          <Badge bg="success">{report.status}</Badge>
                        ) : (
                          <Badge bg="warning" text="dark">{report.status}</Badge>
                        )}
                      </td>
                      <td>
                        <Button variant="outline-primary" size="sm">
                          <Download size={14} />
                          PDF
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </section>
          </Col>

          <Col xl={5}>
            <section className="reports-panel">
              <div className="reports-panel-header">
                <div>
                  <span className="reports-eyebrow">Insights</span>
                  <h2>Leituras prontas</h2>
                </div>
                <BarChart3 size={22} />
              </div>

              <div className="reports-insight-list">
                {insights.map((insight) => (
                  <div key={insight}>
                    <FileText size={18} />
                    <p>{insight}</p>
                  </div>
                ))}
              </div>
            </section>
          </Col>
        </Row>

        <section className="reports-panel reports-occupancy-panel mt-4">
          <div>
            <span className="reports-eyebrow">Projeção</span>
            <h2>Ocupação por categoria</h2>
          </div>
          <div className="reports-progress-grid">
            <div>
              <div><span>Suítes premium</span><strong>82%</strong></div>
              <ProgressBar now={82} />
            </div>
            <div>
              <div><span>Apartamentos família</span><strong>68%</strong></div>
              <ProgressBar now={68} />
            </div>
            <div>
              <div><span>Studios compactos</span><strong>76%</strong></div>
              <ProgressBar now={76} />
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}