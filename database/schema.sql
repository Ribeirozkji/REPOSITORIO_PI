-- ============================================================================
-- Hospeda+ / HostFlow - Schema Oficial (MySQL 8+)
-- ----------------------------------------------------------------------------
-- Aplicacao: plataforma SaaS de gestao e consulta de hoteis.
-- Requisito de seguranca: ISOLAMENTO RIGOROSO POR USUARIO.
--
-- IMPORTANTE SOBRE RLS:
--   MySQL 8 nao possui Row Level Security nativo (como o PostgreSQL).
--   A estrategia adotada neste projeto e a "clausula restrita de escopo":
--   TODA consulta (API e camada de IA) obrigatoriamente filtra
--   `WHERE user_id = ?`, com o parametro injetado dinamicamente a partir
--   do usuario autenticado na sessao (nunca do texto do prompt).
--   Ao final deste arquivo ha o anexo PostgreSQL com RLS nativo (CREATE POLICY)
--   para ambientes que desejem aplicar a mesma regra no proprio banco.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS host CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE host;

-- ----------------------------------------------------------------------------
-- 1. USUARIOS (parceiros / gestores de hoteis)
--    O campo `id_usuario` e a raiz do isolamento: nenhuma outra tabela do
--    dominio do parceiro existe sem uma FK para `usuarios`.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT PRIMARY KEY AUTO_INCREMENT,
    nome_usuario VARCHAR(255) NOT NULL,
    email VARCHAR(191) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    tipo ENUM('admin', 'recepcionista') DEFAULT 'recepcionista',
    pousada_id INT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_usuarios_email (email)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. POUSADAS (legado: unidades operacionais)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pousadas (
    id_pousada INT PRIMARY KEY AUTO_INCREMENT,
    nome_pousadas VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    endereco VARCHAR(100),
    plano CHAR(30)
) ENGINE=InnoDB;

ALTER TABLE usuarios
    ADD CONSTRAINT fk_usuarios_pousada
    FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
    ON DELETE SET NULL;

-- ----------------------------------------------------------------------------
-- 3. HOTELS (cadastro de parceiros - MODULO ONBOARDING)
--    Tabela-alvo do formulario de cadastro. Coluna `user_id` (FK para
--    usuarios) e OBRIGATORIA: e ela que garante o isolamento por sessao.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hotels (
    id_hotel INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    nome VARCHAR(191) NOT NULL,
    endereco VARCHAR(255) NOT NULL DEFAULT '',
    cidade VARCHAR(120) NOT NULL DEFAULT '',
    estado CHAR(2) NOT NULL DEFAULT '',
    preco_base DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    reputacao TINYINT NOT NULL DEFAULT 5 COMMENT 'Score/estrelas de 1 a 5',
    qualidade ENUM('Economico', 'Conforto', 'Luxo', 'Premium') NOT NULL DEFAULT 'Conforto',
    servicos JSON NOT NULL COMMENT 'Array de tags: ["Wi-Fi","Piscina","Estacionamento",...]',
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hotels_usuario
        FOREIGN KEY (user_id) REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE,
    CONSTRAINT ck_hotels_reputacao CHECK (reputacao BETWEEN 1 AND 5),
    CONSTRAINT ck_hotels_preco CHECK (preco_base >= 0),
    INDEX idx_hotels_user (user_id),
    INDEX idx_hotels_user_cidade (user_id, cidade),
    INDEX idx_hotels_user_qualidade (user_id, qualidade)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. ACOMODACOES (unidades vendiveis de uma pousada/hotel)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS acomodacoes (
    id_acomodacao INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_acomodacoes VARCHAR(255),
    descricao TEXT,
    capacidade INT,
    preco_base DECIMAL(10,2),
    imagem_url VARCHAR(255),
    CONSTRAINT fk_acomodacoes_pousada
        FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
        ON DELETE SET NULL,
    INDEX idx_acomodacoes_pousada (pousada_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. HOSPEDES (clientes finais das estadias)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospedes (
    id_hospede INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_hospedes VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    aniversario DATE,
    observacoes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hospedes_pousada
        FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada)
        ON DELETE SET NULL,
    INDEX idx_hospedes_email (email),
    INDEX idx_hospedes_pousada (pousada_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. RESERVAS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservas (
    id_reserva INT PRIMARY KEY AUTO_INCREMENT,
    acomodacao_id INT,
    hospede_id INT,
    data_checkin DATE,
    data_checkout DATE,
    status ENUM('confirmada', 'cancelada', 'check-in', 'check-out') DEFAULT 'confirmada',
    valor_total DECIMAL(10,2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reservas_acomodacao
        FOREIGN KEY (acomodacao_id) REFERENCES acomodacoes(id_acomodacao)
        ON DELETE SET NULL,
    CONSTRAINT fk_reservas_hospede
        FOREIGN KEY (hospede_id) REFERENCES hospedes(id_hospede)
        ON DELETE SET NULL,
    INDEX idx_reservas_hospede (hospede_id),
    INDEX idx_reservas_acomodacao (acomodacao_id),
    INDEX idx_reservas_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. LEADS, CAMPANHAS, AUTOMACOES, PAGAMENTOS, SERVICOS, AVALIACOES, LOGS
--    (dominio operacional legado, todos escopados por pousada)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
    id_lead INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_leads VARCHAR(255),
    email CHAR(50),
    telefone CHAR(30),
    origem VARCHAR(50),
    etapa_pipeline ENUM('novo', 'em contato', 'reservado') DEFAULT 'novo',
    tags TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_leads_pousada FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada) ON DELETE SET NULL,
    INDEX idx_leads_pousada (pousada_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS campanhas (
    id_campanha INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    titulo VARCHAR(100),
    mensagem TEXT,
    tipo ENUM('email', 'whatsapp') DEFAULT 'email',
    data_disparo DATETIME,
    status ENUM('pendente', 'enviada') DEFAULT 'pendente',
    CONSTRAINT fk_campanhas_pousada FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada) ON DELETE SET NULL,
    INDEX idx_campanhas_pousada (pousada_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS automacoes (
    id_automacao INT PRIMARY KEY AUTO_INCREMENT,
    pousada_id INT,
    nome_automacoes VARCHAR(255),
    tipo_evento ENUM('aniversario', 'queda_ocupacao', 'formulario'),
    acao TEXT,
    ativo BOOLEAN DEFAULT TRUE,
    CONSTRAINT fk_automacoes_pousada FOREIGN KEY (pousada_id) REFERENCES pousadas(id_pousada) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pagamentos (
    id_pagamento INT PRIMARY KEY AUTO_INCREMENT,
    reserva_id INT,
    metodo ENUM('pix', 'cartao', 'boleto'),
    valor_pago DECIMAL(10,2),
    status ENUM('pendente', 'pago', 'cancelado'),
    data_pagamento DATETIME,
    CONSTRAINT fk_pagamentos_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS servicos (
    id_servico INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100),
    descricao TEXT,
    preco DECIMAL(10,2)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS servicos_reserva (
    id INT PRIMARY KEY AUTO_INCREMENT,
    reserva_id INT,
    servico_id INT,
    quantidade INT,
    CONSTRAINT fk_sr_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva) ON DELETE CASCADE,
    CONSTRAINT fk_sr_servico FOREIGN KEY (servico_id) REFERENCES servicos(id_servico) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS avaliacoes (
    id_avaliacao INT PRIMARY KEY AUTO_INCREMENT,
    hospede_id INT,
    reserva_id INT,
    nota INT CHECK (nota BETWEEN 1 AND 5),
    comentario TEXT,
    data_avaliacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_aval_hospede FOREIGN KEY (hospede_id) REFERENCES hospedes(id_hospede) ON DELETE SET NULL,
    CONSTRAINT fk_aval_reserva FOREIGN KEY (reserva_id) REFERENCES reservas(id_reserva) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. CONTATOS (formulario funcional da pagina /contato)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contatos (
    id_contato INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NULL,
    nome VARCHAR(191) NOT NULL,
    email VARCHAR(191) NOT NULL,
    assunto VARCHAR(191) NOT NULL,
    mensagem TEXT NOT NULL,
    status ENUM('novo', 'em_andamento', 'resolvido') DEFAULT 'novo',
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_contatos_usuario FOREIGN KEY (user_id) REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    INDEX idx_contatos_user (user_id)
) ENGINE=InnoDB;

-- ============================================================================
-- SEEDS (dados de demonstracao)
-- ============================================================================

INSERT INTO pousadas (nome_pousadas, email, telefone, endereco, plano) VALUES
('Pousada Mar Azul', 'marazul@hostflow.com', '81999990001', 'Av. Beira Mar, 100', 'premium'),
('Chale da Serra', 'serra@hostflow.com', '81999990002', 'Rua das Montanhas, 45', 'basico'),
('Refugio Tropical', 'tropical@hostflow.com', '81999990003', 'Alameda das Palmeiras, 99', 'intermediario');

-- Senhas em texto puro APENAS para demonstracao local.
-- Em producao use bcrypt/argon2 (ver README_ENTREGA.md).
INSERT INTO usuarios (nome_usuario, email, senha_hash, tipo, pousada_id) VALUES
('Ana Souza', 'ana@marazul.com', 'hash123', 'admin', 1),
('Carlos Lima', 'carlos@serra.com', 'hash456', 'recepcionista', 2),
('Joana Silva', 'joana@tropical.com', 'hash789', 'admin', 3),
('Parceiro Demo', 'demo@hospeda.com', 'demo123', 'admin', NULL);

-- Hoteis do parceiro demo (user_id = 4): somente ele enxerga estes registros.
INSERT INTO hotels (user_id, nome, endereco, cidade, estado, preco_base, reputacao, qualidade, servicos) VALUES
(4, 'Hotel Costa do Sol', 'Av. Beira Mar, 1200', 'Fortaleza', 'CE', 289.90, 5, 'Premium', JSON_ARRAY('Wi-Fi', 'Piscina', 'Cafe da Manha', 'Ar-Condicionado', 'Estacionamento')),
(4, 'Pousada Recanto Verde', 'Rua das Flores, 77', 'Gramado', 'RS', 189.50, 4, 'Conforto', JSON_ARRAY('Wi-Fi', 'Cafe da Manha')),
(4, 'Hotel Executivo Centro', 'Rua XV de Novembro, 302', 'Curitiba', 'PR', 359.00, 3, 'Luxo', JSON_ARRAY('Wi-Fi', 'Estacionamento', 'Ar-Condicionado', 'Academia'));

INSERT INTO acomodacoes (pousada_id, nome_acomodacoes, descricao, capacidade, preco_base, imagem_url) VALUES
(1, 'Suite Mar', 'Vista para o mar', 2, 250.00, 'url1.jpg'),
(2, 'Chale Madeira', 'Aconchegante em madeira', 3, 180.00, 'url2.jpg'),
(3, 'Suite Master', 'Ampla com varanda', 4, 350.00, 'url3.jpg');

INSERT INTO hospedes (pousada_id, nome_hospedes, email, telefone, aniversario, observacoes) VALUES
(1, 'Joao Mendes', 'joao@gmail.com', '81991234567', '1990-06-20', 'Prefere andar alto'),
(2, 'Camila Torres', 'camila@hotmail.com', '81997654321', '1995-09-15', '');

INSERT INTO reservas (acomodacao_id, hospede_id, data_checkin, data_checkout, status, valor_total) VALUES
(1, 1, '2026-01-10', '2026-01-12', 'confirmada', 500.00),
(2, 2, '2026-01-15', '2026-01-18', 'confirmada', 540.00);

INSERT INTO contatos (user_id, nome, email, assunto, mensagem) VALUES
(4, 'Ana Souza', 'ana@marazul.com', 'Duplicidade de cobranca', 'Recebi duas cobrancas para a mesma reserva. Preciso de suporte.');

-- ============================================================================
-- INDICES ADICIONAIS (performance das consultas escopadas)
-- ============================================================================
CREATE INDEX idx_reservas_hospede ON reservas(hospede_id);
CREATE INDEX idx_reservas_acomodacao ON reservas(acomodacao_id);
CREATE INDEX idx_hospedes_email ON hospedes(email);

-- ============================================================================
-- ANEXO: POSTGRESQL COM ROW LEVEL SECURITY NATIVO
-- ----------------------------------------------------------------------------
-- Caso o projeto evolua para PostgreSQL, aplique este bloco. A politica
-- garante, no proprio banco, que o usuario da sessao so enxergue os hoteis
-- vinculados ao seu id. A camada de aplicacao continua enviando `user_id`
-- explicitamente (defesa em profundidade).
-- ============================================================================
/*
CREATE TABLE hotels_pg (
    id_hotel BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES usuarios_pg(id_usuario) ON DELETE CASCADE,
    nome VARCHAR(191) NOT NULL,
    endereco VARCHAR(255) NOT NULL DEFAULT '',
    cidade VARCHAR(120) NOT NULL DEFAULT '',
    estado CHAR(2) NOT NULL DEFAULT '',
    preco_base NUMERIC(10,2) NOT NULL DEFAULT 0,
    reputacao SMALLINT NOT NULL DEFAULT 5 CHECK (reputacao BETWEEN 1 AND 5),
    qualidade VARCHAR(20) NOT NULL DEFAULT 'Conforto',
    servicos JSONB NOT NULL DEFAULT '[]',
    criado_em TIMESTAMPTZ DEFAULT now(),
    atualizado_em TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE hotels_pg ENABLE ROW LEVEL SECURITY;

CREATE POLICY hotels_pg_select ON hotels_pg
    FOR SELECT USING (user_id = auth.uid()::bigint);

CREATE POLICY hotels_pg_insert ON hotels_pg
    FOR INSERT WITH CHECK (user_id = auth.uid()::bigint);

CREATE POLICY hotels_pg_update ON hotels_pg
    FOR UPDATE USING (user_id = auth.uid()::bigint)
    WITH CHECK (user_id = auth.uid()::bigint);

CREATE POLICY hotels_pg_delete ON hotels_pg
    FOR DELETE USING (user_id = auth.uid()::bigint);

-- Consulta canonica da camada de IA (identica ao MySQL, com bind param):
--   SELECT * FROM hotels_pg WHERE user_id = auth.uid()::bigint;
*/
