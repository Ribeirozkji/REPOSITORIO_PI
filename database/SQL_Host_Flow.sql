CREATE DATABASE host;
USE host;
-- drop database host;
-- 1. Tabela pousadas
CREATE TABLE pousadas (
    id_pousada INT PRIMARY KEY AUTO_INCREMENT,
    nome_pousadas VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    endereco VARCHAR(100),
    plano CHAR(30)
);

-- 2. Tabela usuarios
CREATE TABLE usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome_usuario VARCHAR(255),
    email CHAR(50),
    senha_hash VARCHAR(255),
    tipo ENUM('admin', 'recepcionista') DEFAULT 'recepcionista',
    pousada_id INT,
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

-- 3. Tabela acomodacoes
CREATE TABLE acomodacoes (
    id_acomodacao INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_acomodacoes VARCHAR(255),
    descricao TEXT,
    capacidade INT,
    preco_base DECIMAL(10,2),
    imagem_url VARCHAR(255),
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

-- 4. Tabela hospedes
CREATE TABLE hospedes (
    id_hospede INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_hospedes VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    aniversario DATE,
    observacoes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

-- 5. Tabela reservas
CREATE TABLE reservas (
    id_reserva INT PRIMARY KEY AUTO_INCREMENT,
    acomodacao_id INT,
    hospede_id INT,
    data_checkin DATE,
    data_checkout DATE,
    status ENUM('confirmada', 'cancelada', 'check-in', 'check-out') DEFAULT 'confirmada',
    valor_total DECIMAL(10,2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (acomodacao_id) REFERENCES acomodacoes(id_acomodacao),
    FOREIGN KEY (hospede_id) REFERENCES hospedes(id_hospede)
);

-- 6. Tabela leads
CREATE TABLE leads (
    id_lead INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_leads VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    origem VARCHAR(50),
    etapa_pipeline ENUM('novo', 'em contato', 'reservado') DEFAULT 'novo',
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

-- 7. Tabela campanhas
CREATE TABLE campanhas (
    id_campanha INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    titulo VARCHAR(100),
    mensagem TEXT,
    tipo ENUM('email', 'whatsapp') DEFAULT 'email',
    data_disparo DATETIME,
    status ENUM('pendente', 'enviada') DEFAULT 'pendente',
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

-- 8. Tabela automacoes
CREATE TABLE automacoes (
    id_automacao INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_automacoes VARCHAR(255),
    tipo_evento ENUM('aniversario', 'queda_ocupacao', 'formulario'),
    acao TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
);

CREATE TABLE pagamentos (
  id_pagamento INT PRIMARY KEY AUTO_INCREMENT,
  reserva_id INT,
  metodo ENUM('pix', 'cartao', 'boleto'),
  valor_pago DECIMAL(10,2),
  status ENUM('pendente', 'pago', 'cancelado'),
  data_pagamento DATETIME,
  FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva)
);


CREATE TABLE servicos (
  id_servico INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(100),
  descricao TEXT,
  preco DECIMAL(10,2)
);

CREATE TABLE servicos_reserva (
  id INT PRIMARY KEY AUTO_INCREMENT,
  reserva_id INT,
  servico_id INT,
  quantidade INT,
  FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva),
  FOREIGN KEY (servico_id) REFERENCES servicos(id_servico)
);

CREATE TABLE avaliacoes (
  id_avaliacao INT PRIMARY KEY AUTO_INCREMENT,
  hospede_id INT,
  reserva_id INT,
  nota INT CHECK (nota BETWEEN 1 AND 5),
  comentario TEXT,
  data_avaliacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospede_id) REFERENCES hospedes(id_hospede),
  FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva)
);

CREATE TABLE logs (
  id_log INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT,
  acao VARCHAR(255),
  entidade VARCHAR(50),
  registro_id INT,
  data_acao DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id_usuario)
);

CREATE TABLE historico_automacoes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  automacao_id INT,
  resultado TEXT,
  data_execucao DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (automacao_id) REFERENCES automacoes(id_automacao)
);



-- Populando algumas tabelas para verificar os resultados 

-- pousadas
INSERT INTO pousadas (nome_pousadas, email, telefone, endereco, plano) VALUES
('Pousada Mar Azul', 'marazul@hostflow.com', '81999990001', 'Av. Beira Mar, 100', 'premium'),
('Chalé da Serra', 'serra@hostflow.com', '81999990002', 'Rua das Montanhas, 45', 'básico'),
('Refúgio Tropical', 'tropical@hostflow.com', '81999990003', 'Alameda das Palmeiras, 99', 'intermediário'),
('Eco Pousada Verde', 'eco@hostflow.com', '81999990004', 'Estrada Verde, 321', 'premium'),
('Solar do Sol', 'solar@hostflow.com', '81999990005', 'Praça do Sol, 88', 'básico');

-- usuarios
INSERT INTO usuarios (nome_usuario, email, senha_hash, tipo, pousada_id) VALUES
('Ana Souza', 'ana@marazul.com', 'hash123', 'admin', 1),
('Carlos Lima', 'carlos@serra.com', 'hash456', 'recepcionista', 2),
('Joana Silva', 'joana@tropical.com', 'hash789', 'admin', 3),
('Rafael Costa', 'rafael@eco.com', 'hash321', 'recepcionista', 4),
('Luciana Melo', 'luciana@solar.com', 'hash654', 'admin', 5);

--  acomodacoes
INSERT INTO acomodacoes (pousada_id, nome_acomodacoes, descricao, capacidade, preco_base, imagem_url) VALUES
(1, 'Suíte Mar', 'Vista para o mar', 2, 250.00, 'url1.jpg'),
(2, 'Chalé Madeira', 'Aconchegante em madeira', 3, 180.00, 'url2.jpg'),
(3, 'Suíte Master', 'Ampla com varanda', 4, 350.00, 'url3.jpg'),
(4, 'Quarto Eco', 'Minimalista ecológico', 2, 200.00, 'url4.jpg'),
(5, 'Quarto Solar', 'Bem iluminado', 2, 220.00, 'url5.jpg');

--  hospedes
INSERT INTO hospedes (pousada_id, nome_hospedes, email, telefone, aniversario, observacoes) VALUES
(1, 'João Mendes', 'joao@gmail.com', '81991234567', '1990-06-20', 'Prefere andar alto'),
(2, 'Camila Torres', 'camila@hotmail.com', '81997654321', '1995-09-15', ''),
(3, 'Lucas Lima', 'lucas@yahoo.com', '81999887766', '1988-11-30', 'Vegetariano'),
(4, 'Mariana Dias', 'mariana@gmail.com', '81994321678', '1992-01-10', ''),
(5, 'Pedro Souza', 'pedro@hotmail.com', '81996543210', '1985-03-22', 'Solicita berço');

-- reservas
INSERT INTO reservas (acomodacao_id, hospede_id, data_checkin, data_checkout, status, valor_total) VALUES
(1, 1, '2025-07-10', '2025-07-12', 'confirmada', 500.00),
(2, 2, '2025-07-15', '2025-07-18', 'cancelada', 0.00),
(3, 3, '2025-07-20', '2025-07-23', 'check-in', 1050.00),
(4, 4, '2025-08-01', '2025-08-03', 'confirmada', 400.00),
(5, 5, '2025-08-05', '2025-08-10', 'check-out', 1100.00);

INSERT INTO leads (pousada_id, nome_leads, email, telefone, origem, etapa_pipeline, tags, created_at) VALUES
(1, 'Carla Mendes', 'carla@gmail.com', '81998877665', 'formulário', 'novo', 'newsletter', NOW()),
(2, 'Diego Costa', 'diego@yahoo.com', '81991111222', 'whatsapp', 'em contato', 'vip', NOW()),
(3, 'Fernanda Silva', 'fernanda@hotmail.com', '81994445566', 'formulário', 'reservado', 'desconto', NOW()),
(4, 'Ricardo Oliveira', 'ricardo@empresa.com', '81995551234', 'whatsapp', 'novo', 'feira-evento', NOW()),
(5, 'Tatiane Ramos', 'tatiane@gmail.com', '81993334455', 'formulário', 'em contato', 'urgente', NOW());

INSERT INTO campanhas (pousada_id, titulo, mensagem, tipo, data_disparo, status) VALUES
(1, 'Aniversário de Julho', 'Parabéns! Ganhe 10% de desconto.', 'email', '2025-07-01 10:00:00', 'enviada'),
(2, 'Volta às Aulas', 'Ofertas especiais para professores!', 'whatsapp', '2025-07-10 09:00:00', 'pendente'),
(3, 'Férias de Verão', 'Reserve agora com 15% OFF.', 'email', '2025-08-01 08:00:00', 'enviada'),
(4, 'Promoção Família', 'Hospedagem gratuita para 1 criança!', 'email', '2025-07-20 12:00:00', 'enviada'),
(5, 'Black Friday', 'Descontos incríveis por tempo limitado.', 'whatsapp', '2025-11-25 15:00:00', 'pendente');



INSERT INTO automacoes (pousada_id, nome_automacoes, tipo_evento, acao, ativo) VALUES
(1, 'Disparo Aniversário', 'aniversario', 'Enviar e-mail com cupom de 10%', TRUE),
(2, 'Campanha Baixa Ocupação', 'queda_ocupacao', 'Ativar campanha com 15% OFF', TRUE),
(3, 'Novo Lead WhatsApp', 'formulario', 'Criar lead e notificar recepção', TRUE),
(4, 'Promoção Semana Família', 'queda_ocupacao', 'Disparar e-mail para leads inativos', TRUE),
(5, 'Boas-vindas Novo Lead', 'formulario', 'Enviar mensagem automática no WhatsApp', TRUE);

EXPLAIN
SELECT
  r.id_reserva,
  h.nome_hospedes,
  a.nome_acomodacoes
FROM reservas r
JOIN hospedes h ON r.hospede_id = h.id_hospede
JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao;

SELECT nome_hospedes
FROM hospedes
WHERE id_hospede IN (
    SELECT hospede_id
    FROM reservas
    GROUP BY hospede_id
    HAVING COUNT(*) > 3
);


SELECT
  r.id_reserva,
  h.nome_hospedes,
  a.nome_acomodacoes,
  r.data_checkin,
  r.data_checkout,
  r.status,
  r.valor_total
FROM reservas r
JOIN hospedes h ON r.hospede_id = h.id_hospede
JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao;

CREATE INDEX idx_reservas_hospede ON reservas(hospede_id);
CREATE INDEX idx_reservas_acomodacao ON reservas(acomodacao_id);
CREATE INDEX idx_hospedes_email ON hospedes(email);

SHOW INDEX FROM reservas;

SELECT 
  TABLE_NAME, 
  INDEX_NAME, 
  COLUMN_NAME, 
  NON_UNIQUE 
FROM information_schema.STATISTICS 
WHERE TABLE_SCHEMA = 'host';  






