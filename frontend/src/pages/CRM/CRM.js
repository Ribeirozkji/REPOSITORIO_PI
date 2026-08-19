import React from 'react';
import { Badge, Button, Col, Row, Table } from 'react-bootstrap';
import {
  ArrowLeft,
  CalendarCheck,
  Mail,
  Phone,
  Sparkles,
  UserPlus,
  Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './CRM.css';

const pipeline = [
  {
    stage: 'Novo lead',
    total: '18',
    color: 'blue',
    leads: ['Família Andrade', 'Pousada Corporativa', 'Casal Recife']
  },
  {
    stage: 'Em negociação',
    total: '11',
    color: 'gold',
    leads: ['Grupo São João', 'Retiro de Yoga', 'Executivo Premium']
  },
  {
    stage: 'Reserva enviada',
    total: '07',
    color: 'green',
    leads: ['Evento litoral', 'Aniversário VIP', 'Pacote feriado']
  },
  {
    stage: 'Ganho',
    total: '23',
    color: 'teal',
    leads: ['Suíte Mar', 'Casa família', 'Final de semana']
  }
];

const tasks = [
  { action: 'Ligar para leads com proposta aberta', due: 'Hoje', icon: Phone },
  { action: 'Enviar e-mail de condições especiais', due: 'Amanhã', icon: Mail },
  { action: 'Confirmar disponibilidade de suítes', due: 'Sexta', icon: CalendarCheck }
];

const contacts = [
  { name: 'Mariana Costa', type: 'Hóspede recorrente', value: 'R$ 4.850', status: 'Quente' },
  { name: 'Grupo Almeida', type: 'Evento corporativo', value: 'R$ 12.400', status: 'Proposta' },
  { name: 'Paulo Henrique', type: 'Lead novo', value: 'R$ 1.980', status: 'Contato' },
  { name: 'Família Nascimento', type: 'Feriado prolongado', value: 'R$ 3.600', status: 'Reserva' }
];

export default function CRM() {
  const navigate = useNavigate();

  return (
    <main className="crm-page">
      <section className="crm-hero">
        <div>
          <span className="crm-eyebrow">Relacionamento</span>
          <h1>CRM e Leads</h1>
          <p>
            Visão demonstrativa do funil comercial, contatos prioritários e próximas tarefas da equipe.
          </p>
        </div>
        <Button variant="light" className="crm-back-button" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={16} />
          Dashboard
        </Button>
      </section>

      <section className="crm-content">
        <Row className="g-3">
          <Col md={3} sm={6}>
            <div className="crm-stat-card">
              <Users size={22} />
              <span>Leads ativos</span>
              <strong>59</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="crm-stat-card">
              <UserPlus size={22} />
              <span>Novos contatos</span>
              <strong>18</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="crm-stat-card">
              <Sparkles size={22} />
              <span>Oportunidades VIP</span>
              <strong>09</strong>
            </div>
          </Col>
          <Col md={3} sm={6}>
            <div className="crm-stat-card">
              <CalendarCheck size={22} />
              <span>Reservas prováveis</span>
              <strong>23</strong>
            </div>
          </Col>
        </Row>

        <section className="crm-panel mt-4">
          <div className="crm-panel-header">
            <div>
              <span className="crm-eyebrow">Pipeline</span>
              <h2>Funil de leads</h2>
            </div>
            <Badge bg="info">Demo</Badge>
          </div>

          <div className="crm-pipeline">
            {pipeline.map((column) => (
              <div className="crm-pipeline-column" key={column.stage}>
                <div className="crm-pipeline-title">
                  <span className={`crm-dot crm-dot-${column.color}`} />
                  <strong>{column.stage}</strong>
                  <Badge bg="light" text="dark">{column.total}</Badge>
                </div>

                {column.leads.map((lead) => (
                  <div className="crm-lead-card" key={lead}>
                    <h3>{lead}</h3>
                    <p>Contato prioritário para fechamento de reserva.</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        <Row className="g-4 mt-1">
          <Col xl={5}>
            <section className="crm-panel">
              <div className="crm-panel-header">
                <div>
                  <span className="crm-eyebrow">Agenda</span>
                  <h2>Tarefas comerciais</h2>
                </div>
              </div>

              <div className="crm-task-list">
                {tasks.map(({ action, due, icon: Icon }) => (
                  <div key={action}>
                    <Icon size={20} />
                    <div>
                      <strong>{action}</strong>
                      <small>{due}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Col>

          <Col xl={7}>
            <section className="crm-panel">
              <div className="crm-panel-header">
                <div>
                  <span className="crm-eyebrow">Contatos</span>
                  <h2>Leads em destaque</h2>
                </div>
              </div>

              <Table responsive hover className="crm-table align-middle">
                <thead>
                  <tr>
                    <th>Contato</th>
                    <th>Perfil</th>
                    <th>Valor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact.name}>
                      <td>{contact.name}</td>
                      <td>{contact.type}</td>
                      <td>{contact.value}</td>
                      <td>
                        <Badge bg={contact.status === 'Quente' ? 'danger' : 'secondary'}>
                          {contact.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </section>
          </Col>
        </Row>
      </section>
    </main>
  );
}