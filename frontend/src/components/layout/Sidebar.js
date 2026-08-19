import React from 'react';
import { Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Hotel } from 'lucide-react';

export default function Sidebar() {
  return (
    <div className="bg-light p-3" style={{ height: '100vh' }}>
      <h5 className="d-flex align-items-center gap-2">
        <Hotel size={18} />
        Hotel de Noronha
      </h5>
      <Nav className="flex-column mt-4">
        <Nav.Item>
          <Nav.Link as={Link} to="/">Dashboard</Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link as={Link} to="/reservas">Reservas</Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link as={Link} to="/clientes">Clientes</Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link as={Link} to="/configuracoes">Configurações</Nav.Link>
        </Nav.Item>
      </Nav>
    </div>
  );
}
