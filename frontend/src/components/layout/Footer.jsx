// src/components/layout/Footer.jsx
//
// Rodape institucional compartilhado por todas as paginas publicas.
// Navegacao 100% real: nenhum link aponta para "#" ou para rota inexistente.
//
//   Institucional  -> /sobre, /privacidade, /termos
//   Suporte        -> /faq, /contato
//   Plataforma     -> /cadastro-hotel, /login
//
// Iconografia: exclusivamente lucide-react (politica zero emojis).

import React from 'react';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
  Hotel, MapPin, Mail, Phone, ShieldCheck, FileText, HelpCircle,
  MessageSquareText, ArrowUpRight, Building2
} from 'lucide-react';
import './Footer.css';

const NAV_INSTITUCIONAL = [
  { label: 'Sobre nos', to: '/sobre', icon: Building2 },
  { label: 'Privacidade', to: '/privacidade', icon: ShieldCheck },
  { label: 'Termos de uso', to: '/termos', icon: FileText }
];

const NAV_SUPORTE = [
  { label: 'Perguntas frequentes', to: '/faq', icon: HelpCircle },
  { label: 'Fale conosco', to: '/contato', icon: MessageSquareText },
  { label: 'Cadastro de hotel', to: '/cadastro-hotel', icon: Hotel }
];

export default function Footer() {
  return (
    <footer className="footer-institucional">
      <Container>
        <Row className="g-4">
          <Col lg={4} md={12}>
            <Link to="/" className="footer-brand">
              <Hotel size={22} />
              <span>
                Hospeda<span className="footer-brand-plus">+</span>
              </span>
            </Link>
            <p className="footer-descricao">
              Plataforma SaaS de gestao e consulta de hoteis. Cadastre seu
              estabelecimento, gerencie seus dados e consulte tudo com o
              assistente de IA, com isolamento rigoroso por usuario.
            </p>
            <div className="footer-contatos">
              <span className="footer-contato-item">
                <Mail size={14} />
                contato@hospeda.com.br
              </span>
              <span className="footer-contato-item">
                <Phone size={14} />
                (85) 4000-0000
              </span>
              <span className="footer-contato-item">
                <MapPin size={14} />
                Fortaleza, Ceara - Brasil
              </span>
            </div>
          </Col>

          <Col lg={2} md={4} xs={6}>
            <h6 className="footer-titulo">Institucional</h6>
            <Nav className="flex-column footer-nav">
              {NAV_INSTITUCIONAL.map((item) => {
                const Icone = item.icon;
                return (
                  <Nav.Link
                    key={item.to}
                    as={Link}
                    to={item.to}
                    className="footer-link"
                  >
                    <Icone size={14} />
                    {item.label}
                  </Nav.Link>
                );
              })}
            </Nav>
          </Col>

          <Col lg={2} md={4} xs={6}>
            <h6 className="footer-titulo">Suporte</h6>
            <Nav className="flex-column footer-nav">
              {NAV_SUPORTE.map((item) => {
                const Icone = item.icon;
                return (
                  <Nav.Link
                    key={item.to}
                    as={Link}
                    to={item.to}
                    className="footer-link"
                  >
                    <Icone size={14} />
                    {item.label}
                  </Nav.Link>
                );
              })}
            </Nav>
          </Col>

          <Col lg={4} md={4} xs={12}>
            <h6 className="footer-titulo">Para parceiros</h6>
            <p className="footer-texto">
              Cadastre seu hotel e libere o assistente IA para responder
              perguntas sobre os seus proprios estabelecimentos, com dados
              protegidos por usuario.
            </p>
            <div className="d-flex gap-2 flex-wrap">
              <Link to="/cadastro-hotel" className="footer-btn footer-btn-primario">
                <Hotel size={15} />
                Cadastrar hotel
              </Link>
              <Link to="/login" className="footer-btn footer-btn-secundario">
                Acessar painel
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </Col>
        </Row>

        <hr className="footer-divisor" />

        <div className="footer-base">
          <span>© 2026 Hospeda+. Todos os direitos reservados.</span>
          <span className="footer-base-links">
            <Link to="/privacidade">Privacidade</Link>
            <Link to="/termos">Termos</Link>
            <Link to="/contato">Contato</Link>
          </span>
        </div>
      </Container>
    </footer>
  );
}
