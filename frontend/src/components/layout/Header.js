import React from 'react';
import { Navbar, Container } from 'react-bootstrap';

export default function Header() {
  return (
    <Navbar bg="primary" variant="dark">
      <Container>
        <Navbar.Brand>Dashboard - Fernando de Noronha</Navbar.Brand>
      </Container>
    </Navbar>
  );
}
