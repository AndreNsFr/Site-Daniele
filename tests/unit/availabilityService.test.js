import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getSlotsLivres } from '../../src/services/availabilityService.js';

// Mock do pool de banco de dados
const mockPool = {
  query: vi.fn()
};

vi.mock('../../src/config/db.js', () => ({
  query: (text, params) => mockPool.query(text, params)
}));

describe('availabilityService.getSlotsLivres', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  
  it('deve retornar slots vazios quando serviço não existe', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [] });
    
    await expect(getSlotsLivres({ data: '2026-01-15', servicoId: 999, pool: mockPool }))
      .rejects.toThrow('SERVICO_INEXISTENTE');
  });
  
  it('deve retornar slots vazios quando dia está fechado', async () => {
    // Serviço existe
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      // Configs - domingo fechado
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '18:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      });
    
    // 2026-01-04 é um domingo
    const slots = await getSlotsLivres({ data: '2026-01-04', servicoId: 1, pool: mockPool });
    expect(slots).toEqual([]);
  });
  
  it('deve gerar slots corretos para dia útil', async () => {
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '12:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      })
      .mockResolvedValueOnce({ rows: [] }) // bloqueadas
      .mockResolvedValueOnce({ rows: [] }); // agendados
    
    // 2026-01-15 é uma quinta-feira
    const slots = await getSlotsLivres({ data: '2026-01-15', servicoId: 1, pool: mockPool });
    
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toHaveProperty('hora');
    expect(slots[0]).toHaveProperty('disponivel', true);
    
    // Verifica se horários estão no formato HH:MM
    slots.forEach(s => {
      expect(s.hora).toMatch(/^([01]\d|2[0-3]):([0-5]\d)$/);
    });
  });
  
  it('deve marcar slots passados como indisponíveis para hoje', async () => {
    const now = new Date();
    const hoje = now.toISOString().split('T')[0];
    const horaAtual = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '18:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });
    
    const slots = await getSlotsLivres({ data: hoje, servicoId: 1, pool: mockPool });
    
    const slotsPassados = slots.filter(s => {
      const [h, m] = s.hora.split(':').map(Number);
      return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
    });
    
    slotsPassados.forEach(s => {
      expect(s.disponivel).toBe(false);
    });
  });
  
  it('deve marcar slots ocupados como indisponíveis', async () => {
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '12:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      })
      .mockResolvedValueOnce({ rows: [] }) // bloqueadas
      .mockResolvedValueOnce({ rows: [{ hora_agendamento: '10:00:00', duracao_minutos: 60 }] });
    
    const slots = await getSlotsLivres({ data: '2026-01-15', servicoId: 1, pool: mockPool });
    
    expect(slots.find(s => s.hora === '09:00').disponivel).toBe(true);
    expect(slots.find(s => s.hora === '10:15').disponivel).toBe(false);
  });
  
  it('deve bloquear data única', async () => {
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '18:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      })
      .mockResolvedValueOnce({ rows: [{ recorrente: false }] }) // bloqueada
      .mockResolvedValueOnce({ rows: [] });
    
    const slots = await getSlotsLivres({ data: '2026-01-15', servicoId: 1, pool: mockPool });
    
    slots.forEach(s => {
      expect(s.disponivel).toBe(false);
    });
  });
  
  it('deve bloquear dia da semana recorrente', async () => {
    mockPool.query
      .mockResolvedValueOnce({ rows: [{ duracao_minutos: 60, intervalo_minutos: 15 }] })
      .mockResolvedValueOnce({ 
        rows: [
          { chave: 'horario_abertura_seg_sex', valor: '09:00' },
          { chave: 'horario_fechamento_seg_sex', valor: '18:00' },
          { chave: 'horario_abertura_sab', valor: '09:00' },
          { chave: 'horario_fechamento_sab', valor: '13:00' },
          { chave: 'horario_abertura_dom', valor: null },
          { chave: 'intervalo_padrao_minutos', valor: '15' }
        ]
      })
      .mockResolvedValueOnce({ rows: [{ recorrente: true, dia_semana: 4 }] }) // quinta-feira recorrente
      .mockResolvedValueOnce({ rows: [] });
    
    // 2026-01-15 é quinta-feira (dia 4)
    const slots = await getSlotsLivres({ data: '2026-01-15', servicoId: 1, pool: mockPool });
    
    slots.forEach(s => {
      expect(s.disponivel).toBe(false);
    });
  });
});