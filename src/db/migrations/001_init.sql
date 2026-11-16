-- Migration: 001_init.sql
-- Schema inicial do Studio Daniele Ferreira

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabela: servico
CREATE TABLE servico (
    id                  SERIAL PRIMARY KEY,
    nome                VARCHAR(100) NOT NULL,
    descricao           TEXT,
    preco               DECIMAL(10,2) NOT NULL CHECK (preco > 0),
    duracao_minutos     INTEGER NOT NULL CHECK (duracao_minutos > 0),
    intervalo_minutos   INTEGER NOT NULL DEFAULT 15 CHECK (intervalo_minutos >= 0),
    ativo               BOOLEAN NOT NULL DEFAULT true,
    criado_em           TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_servico_ativo ON servico (ativo);

-- Tabela: data_bloqueada
CREATE TABLE data_bloqueada (
    id          SERIAL PRIMARY KEY,
    data        DATE,
    motivo      VARCHAR(200) NOT NULL,
    recorrente  BOOLEAN NOT NULL DEFAULT false,
    dia_semana  SMALLINT CHECK (dia_semana BETWEEN 0 AND 6),
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_data_ou_recorrente CHECK (
        (recorrente = false AND data IS NOT NULL AND dia_semana IS NULL) OR
        (recorrente = true  AND data IS NULL AND dia_semana IS NOT NULL)
    ),
    CONSTRAINT uq_data_bloqueada_unica UNIQUE (data)
);

CREATE INDEX idx_data_bloqueada_data ON data_bloqueada (data);
CREATE INDEX idx_data_bloqueada_recorrente ON data_bloqueada (dia_semana);

-- Tabela: agendamento
CREATE TABLE agendamento (
    id                  SERIAL PRIMARY KEY,
    servico_id          INTEGER NOT NULL REFERENCES servico(id) ON DELETE RESTRICT,
    nome_cliente        VARCHAR(150) NOT NULL,
    telefone_cliente    VARCHAR(20) NOT NULL,
    email_cliente       VARCHAR(255) NOT NULL,
    data_agendamento    DATE NOT NULL,
    hora_agendamento    TIME NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'confirmado'
                        CHECK (status IN ('confirmado','cancelado','concluido','nao_compareceu')),
    observacoes         TEXT,
    criado_em           TIMESTAMP NOT NULL DEFAULT NOW(),
    confirmado_em       TIMESTAMP,
    cancelado_em        TIMESTAMP,
    CONSTRAINT uq_servico_data_hora UNIQUE (servico_id, data_agendamento, hora_agendamento)
);

CREATE INDEX idx_agendamento_data ON agendamento (data_agendamento);
CREATE INDEX idx_agendamento_email ON agendamento (email_cliente);
CREATE INDEX idx_agendamento_status_data ON agendamento (status, data_agendamento);

-- Tabela: feedback
CREATE TABLE feedback (
    id                  SERIAL PRIMARY KEY,
    agendamento_id      INTEGER NOT NULL UNIQUE REFERENCES agendamento(id) ON DELETE CASCADE,
    nome_cliente        VARCHAR(150) NOT NULL,
    nota                SMALLINT NOT NULL CHECK (nota BETWEEN 1 AND 5),
    comentario          TEXT,
    publicado           BOOLEAN NOT NULL DEFAULT false,
    criado_em           TIMESTAMP NOT NULL DEFAULT NOW(),
    publicado_em        TIMESTAMP
);

CREATE INDEX idx_feedback_publicado ON feedback (publicado);

-- Tabela: usuario_admin
CREATE TABLE usuario_admin (
    id              SERIAL PRIMARY KEY,
    usuario         VARCHAR(50) NOT NULL UNIQUE,
    senha_hash      VARCHAR(255) NOT NULL,
    ultimo_login    TIMESTAMP,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tabela: configuracao
CREATE TABLE configuracao (
    chave       VARCHAR(50) PRIMARY KEY,
    valor       TEXT NOT NULL,
    descricao   VARCHAR(200)
);

-- Tabela: session (para express-session com connect-pg-simple)
CREATE TABLE "session" (
  "sid" VARCHAR(255) NOT NULL COLLATE "default",
  "sess" JSON NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL
);

ALTER TABLE "session" ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE;

CREATE INDEX "IDX_session_expire" ON "session" ("expire");

-- Trigger: atualizado_em em servico
CREATE OR REPLACE FUNCTION trigger_atualizado_em()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.atualizado_em = NOW();
    RETURN NEW;
END $$;

CREATE TRIGGER trg_servico_atualizado_em
BEFORE UPDATE ON servico
FOR EACH ROW EXECUTE FUNCTION trigger_atualizado_em();