// src/pages/Termos/Termos.js
// Pagina /termos: termos de uso em secoes.

import React from 'react';
import { Container } from 'react-bootstrap';
import { FileText } from 'lucide-react';
import InstitutionalHeader from '../../components/layout/InstitutionalHeader';
import Footer from '../../components/layout/Footer';
import '../Institucional/institucional.css';

const SECOES = [
  {
    titulo: '1. Aceite dos termos',
    itens: [
      'Ao criar uma conta e utilizar a plataforma Hospeda+, voce declara ter lido e aceitado estes termos.',
      'Se nao concordar com qualquer condicao, suspenda o uso dos servicos.'
    ]
  },
  {
    titulo: '2. Cadastro de parceiro',
    itens: [
      'O cadastro exige informacoes verdadeiras e atualizadas.',
      'Cada conta e pessoal e intransferivel.',
      'Voce e responsavel pela guarda das credenciais de acesso.'
    ]
  },
  {
    titulo: '3. Hoteis cadastrados',
    itens: [
      'Os dados cadastrados (nome, localidade, preco, reputacao, qualidade, servicos) sao de responsabilidade do titular da conta.',
      'A plataforma pode rejeitar conteudo falso, ofensivo ou que viole direitos de terceiros.'
    ]
  },
  {
    titulo: '4. Assistente de IA',
    itens: [
      'O assistente responde com base nos dados do proprio usuario, respeitando o isolamento por user_id.',
      'Respostas tem carater informativo e nao constituem recomendacao profissional ou juridica.',
      'E proibido tentar obter dados de outros usuarios por meio de engenharia de prompt.'
    ]
  },
  {
    titulo: '5. Uso aceitavel',
    itens: [
      'E proibido utilizar a plataforma para atividades ilicitas, invasivas ou que comprometam a seguranca.',
      'E proibido tentar acessar, consultar ou manipular dados fora do escopo da propria conta.'
    ]
  },
  {
    titulo: '6. Disponibilidade do servico',
    itens: [
      'A plataforma e oferecida no melhor esforco, podendo sofrer manutencao programada.',
      'Nao garantimos disponibilidade ininterrupta nem a ausencia de erros.'
    ]
  },
  {
    titulo: '7. Limitacao de responsabilidade',
    itens: [
      'A Hospeda+ nao se responsabiliza por decisoes tomadas com base em informacoes de terceiros exibidas na plataforma.',
      'A responsabilidade por prejuizos e limitada ao valor efetivamente pago pelos servicos.'
    ]
  },
  {
    titulo: '8. Rescisao',
    itens: [
      'O parceiro pode encerrar a conta a qualquer momento.',
      'A plataforma pode suspender ou encerrar contas em caso de violacao destes termos.'
    ]
  },
  {
    titulo: '9. Foro',
    itens: [
      'Estes termos sao regidos pela legislacao brasileira.',
      'Fica eleito o foro da comarca de Fortaleza, Ceara, para dirimir eventuais disputas.'
    ]
  }
];

export default function Termos() {
  return (
    <div className="institucional-page">
      <InstitutionalHeader titulo="Termos de uso" />

      <section className="institucional-hero">
        <Container>
          <span className="institucional-eyebrow">
            <FileText size={14} />
            Documentacao juridica
          </span>
          <h1 className="institucional-titulo">Termos de uso</h1>
          <p className="institucional-subtitulo">
            Condicoes gerais de utilizacao da plataforma Hospeda+ pelos
            parceiros cadastrados.
          </p>
        </Container>
      </section>

      <section className="institucional-corpo">
        <Container>
          {SECOES.map((secao) => (
            <div className="institucional-secao" key={secao.titulo}>
              <h2 className="institucional-secao-titulo">
                <FileText size={18} />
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
