import React, { useState } from 'react';
import { Navbar, Nav, Container, Dropdown, Button, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { Palmtree, Pencil, Ticket, LogOut, Hotel, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './HeaderComPerfil.css';

export default function HeaderComPerfil() {
  const navigate = useNavigate();
  const { usuario, logout, atualizarPerfil } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(usuario || {});

  const handleEditarPerfil = () => {
    setFormData(usuario);
    setShowModal(true);
  };

  const handleSalvarPerfil = (e) => {
    e.preventDefault();
    atualizarPerfil(formData);
    setShowModal(false);
    alert('Perfil atualizado com sucesso!');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Navega para a Home e rola até a seção
  const irParaSecao = (id) => {
    navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  if (!usuario) return null;

  return (
    <>
      <Navbar bg="white" expand="lg" className="py-3 sticky-top shadow-sm border-bottom header-com-perfil">
        <Container>
          <Navbar.Brand href="/" className="fw-bold text-dark d-flex align-items-center fs-4">
            <span style={{ color: '#095c7c' }}>
              <Palmtree size={24} className="me-1" />
              Hospeda
            </span>
            <span style={{ color: '#e0a924' }}>+</span>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-navbar-nav" className="border-0 shadow-none" />

          <Navbar.Collapse id="main-navbar-nav" className="justify-content-between">
            <Nav className="mx-auto fw-semibold">
              <button type="button" className="nav-link px-3 text-secondary" onClick={() => irParaSecao('acomodacoes')}>
                Acomodações
              </button>
              <button type="button" className="nav-link px-3 text-secondary" onClick={() => irParaSecao('explorar')}>
                Explorar
              </button>
              <button type="button" className="nav-link px-3 text-secondary" onClick={() => irParaSecao('ofertas')}>
                Ofertas Especiais
              </button>
            </Nav>

            <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">
              <Button
                variant="dark"
                size="sm"
                className="rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1"
                style={{ backgroundColor: '#095c7c', borderColor: '#095c7c' }}
                onClick={() => navigate('/cadastro-hotel')}
              >
                <Hotel size={15} />
                Meus hotéis
              </Button>

              {/* Dropdown do Perfil do Usuário */}
              <Dropdown className="perfil-dropdown">
                <Dropdown.Toggle variant="link" id="dropdown-perfil" className="text-decoration-none text-dark fw-bold d-flex align-items-center gap-2 p-0">
                  <div className="perfil-avatar" style={{ backgroundColor: '#0284c7' }}>
                    {usuario.nome_completo ? usuario.nome_completo.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="d-none d-lg-inline">{usuario.nome_completo?.split(' ')[0] || usuario.nome_usuario?.split(' ')[0] || 'Usuário'}</span>
                </Dropdown.Toggle>

                <Dropdown.Menu align="end" className="perfil-menu shadow">
                  <Dropdown.Item disabled className="text-muted small">
                    <strong>{usuario.email}</strong>
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  
                  <Dropdown.Item onClick={handleEditarPerfil} className="text-dark d-flex align-items-center gap-2">
                    <Pencil size={15} />
                    Editar Perfil
                  </Dropdown.Item>
                  
                  <Dropdown.Item onClick={() => navigate('/cadastro-hotel')} className="text-dark d-flex align-items-center gap-2">
                    <Hotel size={15} />
                    Cadastrar Hotel
                  </Dropdown.Item>
                  
                  <Dropdown.Item onClick={() => navigate('/reserva')} className="text-dark d-flex align-items-center gap-2">
                    <Ticket size={15} />
                    Minhas Reservas
                  </Dropdown.Item>

                  {/* PAINEL ADMINISTRATIVO (Exibido para ana@marazul.com ou admin) */}
                  {(usuario?.email === 'ana@marazul.com' || usuario?.perfil === 'admin') && (
                    <Dropdown.Item 
                      onClick={() => navigate('/dashboard')} 
                      className="text-primary fw-semibold d-flex align-items-center gap-2"
                    >
                      <LayoutDashboard size={15} />
                      Painel Administrativo
                    </Dropdown.Item>
                  )}

                  <Dropdown.Divider />
                  
                  <Dropdown.Item onClick={handleLogout} className="text-danger d-flex align-items-center gap-2">
                    <LogOut size={15} />
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Modal de Edição de Perfil */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton className="bg-light border-bottom">
          <Modal.Title className="fw-bold">Editar Perfil</Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4">
          <Form onSubmit={handleSalvarPerfil}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Nome Completo</Form.Label>
              <Form.Control
                type="text"
                value={formData.nome_completo || ''}
                onChange={(e) => setFormData({ ...formData, nome_completo: e.target.value })}
                placeholder="Seu nome completo"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Email</Form.Label>
              <Form.Control
                type="email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="seu.email@exemplo.com"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Telefone</Form.Label>
              <Form.Control
                type="tel"
                value={formData.telefone || ''}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                placeholder="(00) 00000-0000"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Data de Nascimento</Form.Label>
              <Form.Control
                type="date"
                value={formData.aniversario || ''}
                onChange={(e) => setFormData({ ...formData, aniversario: e.target.value })}
              />
            </Form.Group>

            <div className="d-flex gap-2 mt-4">
              <Button variant="secondary" onClick={() => setShowModal(false)} className="flex-grow-1">
                Cancelar
              </Button>
              <Button variant="primary" type="submit" className="flex-grow-1 fw-bold" style={{ backgroundColor: '#0284c7', borderColor: '#0284c7' }}>
                Salvar Alterações
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
}
