// src/pages/Sobre/Sobre.js
// Pagina institucional /sobre: visao, missao, valores e metricas.

import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import {
  Eye, Target, ShieldCheck, Lock, Bot, BarChart3, Building2,
  Headset, Globe2
} from 'lucide-react';
import InstitutionalHeader from '../../components/layout/InstitutionalHeader';
import Footer from '../../components/layout/Footer';
import '../Institucional/institucional.css';

const VALORES = [
  {
    icone: ShieldCheck,
    titulo: 'Isolamento por usuario',
    texto:
      'Cada parceiro acessa somente os dados vinculados a sua conta. A regra vale para a API e para o assistente de IA.'
  },
  {
    icone: Lock,
    titulo: 'Seguranca em primeiro lugar',
    texto:
      'Consultas parametrizadas, escopo rigido por user_id e politicas de acesso aplicadas em todas as camadas.'
  },
  {
    icone: Bot,
    titulo: 'IA contextual',
    texto:
      'O assistente responde exclusivamente com base nos hoteis do usuario logado, sem vazamento de escopo global.'
  },
  {
    icone: BarChart3,
    titulo: 'Gestao orientada a dados',
    texto:
      'Reputacao, qualidade e precos consolidados em indicadores para decisoes mais rapidas e precisas.'
  }
];

const METRICAS = [
  { valor: '1', rotulo: 'plataforma unica' },
  { valor: '5', rotulo: 'subpaginas institucionais' },
  { valor: '100%', rotulo: 'das consultas escopadas por user_id' },
  { valor: '0', rotulo: 'rotas quebradas no rodape' }
];

export default function Sobre() {
  return (
    <div className="institucional-page">
      <InstitutionalHeader titulo="Sobre nos" />

      <section className="institucional-hero">
        <Container>
          <span className="institucional-eyebrow">
            <Building2 size={14} />
            Institucional
          </span>
          <h1 className="institucional-titulo">Sobre a Hospeda+</h1>
          <p className="institucional-subtitulo">
            Uma plataforma SaaS de gestao e consulta de hoteis construida
            para parceiros que querem cadastrar, gerenciar e consultar seus
            estabelecimentos com seguranca e inteligencia.
          </p>
        </Container>
      </section>

      <section className="institucional-corpo">
        <Container>
          <Row className="g-4 mb-5">
            <Col md={6}>
              <div className="institucional-secao">
                <h2 className="institucional-secao-titulo">
                  <Eye size={18} />
                  Nossa visao
                </h2>
                <p className="institucional-paragrafo">
                  Ser a principal porta de entrada digital do setor de
                  hospedagem brasileiro, conectando pequenos e medios
                  hoteis a tecnologia de ponta — incluindo um assistente
                  de IA que conhece cada propriedade como se fosse unica.
                </p>
              </div>
            </Col>
            <Col md={6}>
              <div className="institucional-secao">
                <h2 className="institucional-secao-titulo">
                  <Target size={18} />
                  Nossa missao
                </h2>
                <p className="institucional-paragrafo">
                  Democratizar a gestao hoteleira: cadastro em minutos,
                  painel simples, consultas em linguagem natural e dados
                  protegidos por usuario — para que cada parceiro cresca
                  com confianca e autonomia.
                </p>
              </div>
            </Col>
          </Row>

          <div className="institucional-secao">
            <h2 className="institucional-secao-titulo">
              <Globe2 size={18} />
              Nossos valores
            </h2>
            <div className="institucional-valores">
              {VALORES.map((valor) => {
                const Icone = valor.icone;
                return (
                  <div key={valor.titulo} className="institucional-valor">
                    <span className="institucional-valor-icone">
                      <Icone size={20} />
                    </span>
                    <h6>{valor.titulo}</h6>
                    <p>{valor.texto}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="institucional-secao">
            <h2 className="institucional-secao-titulo">
              <BarChart3 size={18} />
              A plataforma em numeros
            </h2>
            <div className="institucional-metricas">
              {METRICAS.map((metrika) => (
                <div key={metrika.rotulo} className="institucional-metrika">
                  <div className="institucional-metrika-valor">
                    {metrika.valor}
                  </div>
                  <div className="institucional-metrika-rotulo">
                    {metrika.rotulo}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="institucional-secao">
            <h2 className="institucional-secao-titulo">
              <Headset size={18} />
              Fale com a gente
            </h2>
            <p className="institucional-paragrafo">
              Duvidas sobre cadastro, precos ou uso da plataforma? Visite a
              pagina de contato e nossa equipe responde em ate 1 dia util.
            </p>
          </div>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
