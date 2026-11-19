-- Migration: 002_add_service_image.sql
-- Add image support to servico table

ALTER TABLE servico
ADD COLUMN IF NOT EXISTS imagem_url VARCHAR(500);

COMMENT ON COLUMN servico.imagem_url IS 'URL/caminho da imagem do serviço (armazenada localmente ou CDN)';