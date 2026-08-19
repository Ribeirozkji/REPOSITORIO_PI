import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Home from './pages/Home/Home';
import Login from './pages/Login/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import Reserva from './pages/Reservas/Reservas';
import CadastroHospede from './pages/CadastroHospede/CadastroHospede';
import Marketing from './pages/Marketing/Marketing';
import Campanhas from './pages/Campanhas/Campanhas';
import Relatorios from './pages/Relatorios/Relatorios';
import CRM from './pages/CRM/CRM';
import Chatbot from './components/Chatbot';

// Modulos novos
import CadastroHotelPage from './pages/CadastroHotel/CadastroHotelPage';
import Sobre from './pages/Sobre/Sobre';
import Privacidade from './pages/Privacidade/Privacidade';
import Termos from './pages/Termos/Termos';
import FAQ from './pages/FAQ/FAQ';
import Contato from './pages/Contato/Contato';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Home.js como página inicial */}
          <Route path="/" element={<Home />} />

          {/* Rotas publicas institucionais (rodape) */}
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="/termos" element={<Termos />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contato" element={<Contato />} />

          {/* Autenticacao */}
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro-hospede" element={<CadastroHospede />} />

          {/* Onboarding de parceiro: cadastro e gestao de hoteis */}
          <Route path="/cadastro-hotel" element={<CadastroHotelPage />} />

          {/* Demais rotas */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reserva" element={<Reserva />} />
          <Route path="/chatbot" element={<Chatbot defaultOpen />} />
          <Route path="/marketing" element={<Marketing />} />
          <Route path="/campanhas" element={<Campanhas />} />
          <Route path="/relatorios" element={<Relatorios />} />
          <Route path="/crm" element={<CRM />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
