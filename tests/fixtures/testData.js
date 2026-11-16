// Test fixtures and utilities

export const testServico = {
  nome: 'Extensão Clássica',
  descricao: 'Extensão de cílios fio a fio clássica',
  preco: 180.00,
  duracao_minutos: 90,
  intervalo_minutos: 15,
  ativo: true
};

export const testAgendamento = {
  servico_id: 1,
  nome_cliente: 'Maria Silva',
  telefone_cliente: '(11) 99999-9999',
  email_cliente: 'maria@email.com',
  data_agendamento: '2026-01-15',
  hora_agendamento: '10:00',
  observacoes: 'Primeira vez'
};

export const testDataBloqueada = {
  data: '2026-02-15',
  motivo: 'Feriado de Carnaval',
  recorrente: false
};

export const testDataBloqueadaRecorrente = {
  motivo: 'Fechado às segundas',
  recorrente: true,
  dia_semana: 1
};

export const testFeedback = {
  agendamento_id: 1,
  nome_cliente: 'Maria Silva',
  nota: 5,
  comentario: 'Excelente atendimento!',
  publicado: true
};

export const testConfiguracoes = [
  { chave: 'horario_abertura_seg_sex', valor: '09:00', descricao: 'Início expediente segunda a sexta' },
  { chave: 'horario_fechamento_seg_sex', valor: '18:00', descricao: 'Fim expediente segunda a sexta' },
  { chave: 'horario_abertura_sab', valor: '09:00', descricao: 'Início expediente sábado' },
  { chave: 'horario_fechamento_sab', valor: '13:00', descricao: 'Fim expediente sábado' },
  { chave: 'horario_abertura_dom', valor: null, descricao: 'Domingo fechado' },
  { chave: 'intervalo_padrao_minutos', valor: '15', descricao: 'Intervalo padrão' },
  { chave: 'antecedencia_maxima_dias', valor: '90', descricao: 'Antecedência máxima' }
];

export function createMockPool() {
  return {
    query: vi.fn(),
    connect: vi.fn(),
    end: vi.fn()
  };
}

export function createMockRequest(body = {}, params = {}, query = {}) {
  return {
    body,
    params,
    query,
    validated: body,
    session: {},
    accepts: () => false
  };
}

export function createMockResponse() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    render: vi.fn().mockReturnThis(),
    redirect: vi.fn().mockReturnThis(),
    cookie: vi.fn().mockReturnThis(),
    clearCookie: vi.fn().mockReturnThis()
  };
  return res;
}

export function createMockNext() {
  return vi.fn();
}