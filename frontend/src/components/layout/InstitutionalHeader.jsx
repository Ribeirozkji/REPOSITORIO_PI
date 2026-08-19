// src/components/layout/InstitutionalHeader.jsx
// Cabecalho compartilhado das paginas institucionais (Sobre, Privacidade,
// Termos, FAQ, Contato). Navegacao real, sem emojis, iconografia lucide.

import React from 'react';
import { Container, Navbar, Nav, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { Hotel, ArrowLeft } from 'lucide-react';

export default function InstitutionalHeader({ titulo }) {
  const navigate = useNavigate();

  return (
    <Navbar
      bg="white"
      expand="lg"
      className="py-3 sticky-top shadow-sm border-bottom institutional-header"
    >
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center gap-2 fs-4">
          <span style={{ color: '#095c7c' }}>
            <Hotel size={26} />
          </span>
          <span style={{ color: '#095c7c' }}>
            Hospeda<span style={{ color: '#e0a924' }}>+</span>
          </span>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="institutional-nav" className="border-0 shadow-none" />

        <Navbar.Collapse id="institutional-nav" className="justify-content-between">
          <Nav className="mx-auto fw-semibold">
            <Nav.Link as={Link} to="/sobre" className="px-3 text-secondary">
              Sobre
            </Nav.Link>
            <Nav.Link as={Link} to="/faq" className="px-3 text-secondary">
              Duvidas
            </Nav.Link>
            <Nav.Link as={Link} to="/contato" className="px-3 text-secondary">
              Contato
            </Nav.Link>
          </Nav>
          <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">
            <span className="text-muted small d-none d-md-inline fw-semibold">
              {titulo}
            </span>
            <Button
              variant="dark"
              className="rounded-pill px-4 fw-semibold shadow-sm"
              style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
              onClick={() => navigate('/cadastro-hotel')}
            >
              Cadastrar hotel
            </Button>
            <Button
              variant="link"
              className="text-dark text-decoration-none fw-bold px-1"
              onClick={() => navigate('/')}
            >
              <ArrowLeft size={15} className="me-1" />
              Voltar
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
