// src/pages/FAQ/FAQ.js
// Pagina /faq: accordion dinamico de duvidas frequentes.

import React from 'react';
import { Container, Accordion } from 'react-bootstrap';
import { HelpCircle } from 'lucide-react';
import InstitutionalHeader from '../../components/layout/InstitutionalHeader';
import Footer from '../../components/layout/Footer';
import '../Institucional/institucional.css';

const PERGUNTAS = [
  {
    pergunta: 'Como cadastro meu hotel na plataforma?',
    resposta:
      'Acesse a pagina "Cadastro de hotel", faca login com sua conta de parceiro e preencha o formulario com nome, localidade, preco base, reputacao, qualidade e servicos. O registro e salvo automaticamente vinculado ao seu usuario.'
  },
  {
    pergunta: 'O assistente de IA consulta dados de outros usuarios?',
    resposta:
      'Nao. Todas as consultas do assistente sao filtradas pelo user_id da sua sessao ativa. A query executada no banco e sempre restrita a "WHERE user_id = ?", com o valor injetado pelo servidor, nunca pelo texto da pergunta.'
  },
  {
    pergunta: 'Preciso de conhecimento tecnico para usar a plataforma?',
    resposta:
      'Nao. O cadastro e guiado por formulario, e as consultas podem ser feitas em linguagem natural, por exemplo: "quais sao meus hoteis mais bem avaliados?" ou "qual o preco medio dos meus hoteis?"'
  },
  {
    pergunta: 'O que acontece se eu nao tiver hoteis cadastrados?',
    resposta:
      'O assistente responde de forma amigavel, orientando voce a cadastrar o primeiro hotel, sem exibir erros no console nem quebrar a interface.'
  },
  {
    pergunta: 'Quais servicos posso cadastrar para cada hotel?',
    resposta:
      'Ha uma lista de tags predefinidas: Wi-Fi, Piscina, Estacionamento, Cafe da Manha, Ar-Condicionado, Academia, Restaurante, Bar, Pet Friendly, Transfer, Lavanderia, TV a Cabo, Frigobar, Banheira, Sauna e Quadra de Esportes. Voce pode marcar varias em cada hotel.'
  },
  {
    pergunta: 'Como funcionam reputacao e qualidade?',
    resposta:
      'Reputacao e um score de 1 a 5 estrelas. Qualidade e uma classificacao em Economico, Conforto, Luxo ou Premium. Ambos sao usados pelo assistente para responder sobre o perfil dos seus estabelecimentos.'
  },
  {
    pergunta: 'Meus dados estao seguros?',
    resposta:
      'Sim. A arquitetura aplica isolamento rigoroso por usuario em todas as camadas (API e IA), consultas parametrizadas e escopo restrito. Veja nossas politicas em Privacidade e Termos de uso.'
  },
  {
    pergunta: 'Como falo com o suporte?',
    resposta:
      'Use a pagina de contato e preencha o formulario com nome, email, assunto e mensagem. Sua solicitacao fica registrada e nossa equipe responde em ate 1 dia util.'
  }
];

export default function FAQ() {
  return (
    <div className="institucional-page">
      <InstitutionalHeader titulo="Duvidas frequentes" />

      <section className="institucional-hero">
        <Container>
          <span className="institucional-eyebrow">
            <HelpCircle size={14} />
            Suporte
          </span>
          <h1 className="institucional-titulo">Perguntas frequentes</h1>
          <p className="institucional-subtitulo">
            Reunimos as principais duvidas sobre cadastro, assistente de IA,
            seguranca e uso da plataforma.
          </p>
        </Container>
      </section>

      <section className="institucional-corpo">
        <Container>
          <Accordion defaultActiveKey="0" className="institucional-faq">
            {PERGUNTAS.map((item, index) => (
              <Accordion.Item eventKey={String(index)} key={index}>
                <Accordion.Header>{item.pergunta}</Accordion.Header>
                <Accordion.Body>{item.resposta}</Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </Container>
      </section>

      <Footer />
    </div>
  );
}
