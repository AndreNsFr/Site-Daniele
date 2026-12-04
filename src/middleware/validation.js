import { z } from 'zod';

const telefoneBR = z.string().regex(/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/, 'Telefone inválido (ex: (11) 99999-9999)');
const emailSchema = z.string().email('Email inválido');
const dataISO = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve ser YYYY-MM-DD');
const hora24 = z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Hora deve ser HH:MM (24h)');
const positiveInt = z.number().int().positive();
const nonNegativeInt = z.number().int().nonnegative();

const booleanoForm = z.union([z.boolean(), z.enum(['true', 'false']).transform(v => v === 'true')]);

export const servicoSchema = z.object({
  nome: z.string().min(2).max(100),
  descricao: z.string().max(2000).optional(),
  preco: z.coerce.number({ invalid_type_error: 'Preço inválido' }).positive('Preço deve ser maior que zero'),
  duracao_minutos: z.coerce.number().int().min(15).max(480),
  intervalo_minutos: z.coerce.number().int().min(0).max(60).default(15),
  ativo: booleanoForm.default(true),
});

export const agendamentoCriarSchema = z.object({
  servico_id: positiveInt,
  nome_cliente: z.string().min(2).max(150),
  telefone_cliente: telefoneBR,
  email_cliente: emailSchema,
  data_agendamento: dataISO,
  hora_agendamento: hora24,
  observacoes: z.string().max(1000).optional(),
});

export const agendamentoAtualizarSchema = z.object({
  status: z.enum(['confirmado', 'cancelado', 'concluido', 'nao_compareceu']),
  observacoes: z.string().max(1000).optional(),
});

export const dataBloqueadaSchema = z.object({
  data: dataISO.optional(),
  motivo: z.string().min(2).max(200),
  recorrente: z.boolean(),
  dia_semana: z.number().int().min(0).max(6).optional(),
}).refine(
  (d) => (d.recorrente ? d.dia_semana !== undefined : d.data !== undefined),
  { message: 'Se recorrente, dia_semana é obrigatório; se não, data é obrigatória', path: ['data', 'dia_semana'] }
);

export const feedbackSchema = z.object({
  agendamento_id: positiveInt,
  nome_cliente: z.string().min(2).max(150),
  nota: z.number().int().min(1).max(5),
  comentario: z.string().max(2000).optional(),
  publicado: z.boolean().default(false),
});

export const configuracaoSchema = z.object({
  valor: z.string(),
});

export const loginSchema = z.object({
  usuario: z.string().min(1),
  senha: z.string().min(1),
});

export const disponibilidadeSchema = z.object({
  data: dataISO,
  servico_id: positiveInt,
});

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        erro: 'VALIDACAO',
        mensagem: 'Dados de entrada inválidos',
        detalhes: result.error.flatten().fieldErrors,
      });
    }
    req.validated = result.data;
    next();
  };
}