-- Script de referência do banco de dados PostgreSQL
-- Projeto: Order Management System

-- 1. Criar o banco (executar uma vez, fora da transação padrão do Postgres)
-- CREATE DATABASE psgdb;

-- 2. Tabelas (o Hibernate cria automaticamente com ddl-auto=update,
--    mas este script serve como documentação e backup):

CREATE TABLE IF NOT EXISTS produtos (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco NUMERIC(10,2) NOT NULL,
    imagem_url VARCHAR(500),
    disponivel BOOLEAN NOT NULL DEFAULT TRUE,
    destaque BOOLEAN NOT NULL DEFAULT FALSE,
    categoria VARCHAR(30) NOT NULL CHECK (categoria IN ('ENTRADAS', 'GRELHADOS', 'SOBREMESA', 'BEBIDA'))
);

CREATE TABLE IF NOT EXISTS mesas (
    id BIGSERIAL PRIMARY KEY,
    numero INTEGER NOT NULL UNIQUE,
    estado VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
    id BIGSERIAL PRIMARY KEY,
    data_hora TIMESTAMP NOT NULL,
    estado VARCHAR(30) NOT NULL,
    total NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    mesa_id BIGINT NOT NULL REFERENCES mesas(id)
);

CREATE TABLE IF NOT EXISTS itens_pedido (
    id BIGSERIAL PRIMARY KEY,
    quantidade INTEGER NOT NULL,
    preco_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    pedido_id BIGINT NOT NULL REFERENCES pedidos(id),
    produto_id BIGINT NOT NULL REFERENCES produtos(id)
);