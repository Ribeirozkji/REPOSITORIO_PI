// src/pages/Privacidade/Privacidade.js
// Pagina /privacidade: politica de privacidade em secoes.

import React from 'react';
import { Container } from 'react-bootstrap';
import { ShieldCheck } from 'lucide-react';
import InstitutionalHeader from '../../components/layout/InstitutionalHeader';
import Footer from '../../components/layout/Footer';
import '../Institucional/institucional.css';

const SECOES = [
  {
    titulo: '1. Dados que coletamos',
    itens: [
      'Dados de cadastro: nome, email e dados de contato fornecidos no registro de parceiro.',
      'Dados dos hoteis: nome, localidade, preco base, reputacao, qualidade e servicos cadastrados.',
      'Dados de uso: interacoes com o painel e com o assistente de IA.'
    ]
  },
  {
    titulo: '2. Uso dos dados',
    itens: [
      'Operar a plataforma: cadastro, gestao e consulta de hoteis.',
      'Gerar respostas do assistente de IA com base exclusivamente nos dados do usuario logado.',
      'Suporte ao cliente e melhorias de produto.'
    ]
  },
  {
    titulo: '3. Isolamento e seguranca',
    itens: [
      'Todas as consultas ao banco sao filtradas pelo user_id da sessao ativa.',
      'A camada de IA nunca consulta dados fora do escopo do usuario.',
      'Consultas parametrizadas (bind params) para prevenir injecao SQL.'
    ]
  },
  {
    titulo: '4. Compartilhamento',
    itens: [
      'Nao vendemos dados pessoais.',
      'Dados podem ser compartilhados apenas com prestadores de servico essenciais (hospedagem, banco de dados) sob obrigacao de confidencialidade.',
      'Dados agregados e anonimizados podem ser usados para estatisticas internas.'
    ]
  },
  {
    titulo: '5. Retencao',
    itens: [
      'Mantemos os dados enquanto a conta estiver ativa.',
      'Ao excluir a conta, os hoteis vinculados sao removidos (ON DELETE CASCADE).'
    ]
  },
  {
    titulo: '6. Seus direitos',
    itens: [
      'Acessar, corrigir ou excluir seus dados pessoais.',
      'Revogar o consentimento a qualquer momento.',
      'Solicitar portabilidade, quando aplicavel.',
      'Entre em contato pela pagina de contato para exercer seus direitos.'
    ]
  },
  {
    titulo: '7. Alteracoes desta politica',
    itens: [
      'Esta politica pode ser atualizada periodicamente.',
      'Alteracoes relevantes serao comunicadas por meio da propria plataforma ou por email.'
    ]
  }
];

export default function Privacidade() {
  return (
    <div className="institucional-page">
      <InstitutionalHeader titulo="Privacidade" />

      <section className="institucional-hero">
        <Container>
          <span className="institucional-eyebrow">
            <ShieldCheck size={14} />
            Documentacao juridica
          </span>
          <h1 className="institucional-titulo">Politica de privacidade</h1>
          <p className="institucional-subtitulo">
            Como coletamos, usamos e protegemos os dados dos parceiros da
            plataforma Hospeda+.
          </p>
        </Container>
      </section>

      <section className="institucional-corpo">
        <Container>
          {SECOES.map((secao) => (
            <div className="institucional-secao" key={secao.titulo}>
              <h2 className="institucional-secao-titulo">
                <ShieldCheck size={18} />
                {secao.titulo}
              </h2>
              <ul className="institucional-lista">
                {secao.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
          <p className="institucional-atualizacao">
            Ultima atualizacao: 1 de janeiro de 2026.
          </p>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
