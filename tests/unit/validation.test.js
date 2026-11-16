import { describe, it, expect } from 'vitest';
import { 
  servicoSchema, 
  agendamentoCriarSchema, 
  agendamentoAtualizarSchema,
  dataBloqueadaSchema,
  feedbackSchema,
  loginSchema
} from '../../src/middleware/validation.js';

describe('Validation Schemas', () => {
  describe('servicoSchema', () => {
    it('deve validar serviço válido', () => {
      const data = {
        nome: 'Extensão de cílios',
        preco: 150.00,
        duracao_minutos: 90
      };
      
      const result = servicoSchema.safeParse(data);
      expect(result.success).toBe(true);
      expect(result.data.intervalo_minutos).toBe(15); // default
      expect(result.data.ativo).toBe(true); // default
    });
    
    it('deve rejeitar nome muito curto', () => {
      const data = { nome: 'A', preco: 100, duracao_minutos: 60 };
      const result = servicoSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve rejeitar preço negativo', () => {
      const data = { nome: 'Serviço', preco: -10, duracao_minutos: 60 };
      const result = servicoSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve rejeitar duração inválida', () => {
      const data = { nome: 'Serviço', preco: 100, duracao_minutos: 10 };
      const result = servicoSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
  
  describe('agendamentoCriarSchema', () => {
    const validData = {
      servico_id: 1,
      nome_cliente: 'Maria Silva',
      telefone_cliente: '(11) 99999-9999',
      email_cliente: 'maria@email.com',
      data_agendamento: '2026-01-15',
      hora_agendamento: '10:00'
    };
    
    it('deve validar agendamento válido', () => {
      const result = agendamentoCriarSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
    
    it('deve rejeitar telefone inválido', () => {
      const data = { ...validData, telefone_cliente: '123' };
      const result = agendamentoCriarSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve aceitar telefone sem formatação', () => {
      const data = { ...validData, telefone_cliente: '11999999999' };
      const result = agendamentoCriarSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
    
    it('deve rejeitar email inválido', () => {
      const data = { ...validData, email_cliente: 'invalido' };
      const result = agendamentoCriarSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve rejeitar data no formato errado', () => {
      const data = { ...validData, data_agendamento: '15/01/2026' };
      const result = agendamentoCriarSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve rejeitar hora inválida', () => {
      const data = { ...validData, hora_agendamento: '25:00' };
      const result = agendamentoCriarSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
  
  describe('dataBloqueadaSchema', () => {
    it('deve validar data única', () => {
      const data = { data: '2026-01-15', motivo: 'Feriado', recorrente: false };
      const result = dataBloqueadaSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
    
    it('deve validar recorrente com dia_semana', () => {
      const data = { motivo: 'Fechado às segundas', recorrente: true, dia_semana: 1 };
      const result = dataBloqueadaSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
    
    it('deve rejeitar recorrente sem dia_semana', () => {
      const data = { motivo: 'Fechado', recorrente: true };
      const result = dataBloqueadaSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
    
    it('deve rejeitar data única sem data', () => {
      const data = { motivo: 'Feriado', recorrente: false };
      const result = dataBloqueadaSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
  
  describe('feedbackSchema', () => {
    it('deve validar feedback válido', () => {
      const data = { agendamento_id: 1, nome_cliente: 'Maria', nota: 5 };
      const result = feedbackSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
    
    it('deve rejeitar nota fora do intervalo', () => {
      const data = { agendamento_id: 1, nome_cliente: 'Maria', nota: 6 };
      const result = feedbackSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
  
  describe('loginSchema', () => {
    it('deve validar login válido', () => {
      const data = { usuario: 'admin', senha: 'senha123' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
    
    it('deve rejeitar campos vazios', () => {
      const data = { usuario: '', senha: '' };
      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(false);
    });
  });
});