import bcrypt from 'bcrypt';
import { query, transaction } from '../src/config/db.js';
import { config } from '../src/config/env.js';

async function seed() {
  try {
    await transaction(async (client) => {
      // Admin
      if (!config.ADMIN_PASS) throw new Error('Defina ADMIN_PASS no .env antes de rodar o seed');
      const hash = await bcrypt.hash(config.ADMIN_PASS, 12);
      await client.query(
        `INSERT INTO usuario_admin (usuario, senha_hash) VALUES ($1, $2)
         ON CONFLICT (usuario) DO UPDATE SET senha_hash = $2`,
        [config.ADMIN_USER, hash]
      );
      console.log(`[seed] Admin "${config.ADMIN_USER}" criado/atualizado`);

      // Configurações padrão
      const configs = [
        ['horario_abertura_seg_sex', '09:00', 'Início expediente segunda a sexta'],
        ['horario_fechamento_seg_sex', '18:00', 'Fim expediente segunda a sexta'],
        ['horario_abertura_sab', '09:00', 'Início expediente sábado'],
        ['horario_fechamento_sab', '13:00', 'Fim expediente sábado'],
        ['horario_abertura_dom', '', 'Domingo fechado (não abre)'],
        ['horario_fechamento_dom', '', 'Fim expediente domingo (vazio = fechado)'],
        ['intervalo_padrao_minutos', '15', 'Intervalo padrão entre atendimentos'],
        ['antecedencia_maxima_dias', '90', 'Dias máximos para agendamento antecipado'],
        ['nome_estudio', 'Studio Daniele Ferreira', 'Nome exibido no site'],
        ['email_smtp_host', config.SMTP_HOST || '', 'Servidor SMTP'],
        ['email_smtp_porta', String(config.SMTP_PORT || 587), 'Porta SMTP'],
        ['email_smtp_usuario', config.SMTP_USER || '', 'Usuário SMTP'],
        ['email_smtp_senha', config.SMTP_PASS || '', 'Senha SMTP (não é exibida na tela)'],
        ['email_remetente', config.EMAIL_REMETENTE || 'Studio Daniele Ferreira <noreply@studio.com>', 'Remetente e-mails transacionais'],
        ['ga4_measurement_id', config.GA4_MEASUREMENT_ID || '', 'GA4 Measurement ID (G-XXXXXXXXXX)'],
        ['telefone_whatsapp', '', 'WhatsApp com DDD (ex: 5511999999999)'],
        ['endereco', '', 'Endereço completo para rodapé/contato'],
      ];

      for (const [chave, valor, descricao] of configs) {
        await client.query(
          `INSERT INTO configuracao (chave, valor, descricao) VALUES ($1, $2, $3)
           ON CONFLICT (chave) DO NOTHING`,
          [chave, valor, descricao]
        );
      }
      console.log('[seed] Configurações padrão aplicadas');
    });

    console.log('[seed] Concluído com sucesso');
    process.exit(0);
  } catch (e) {
    console.error('[seed] Erro:', e);
    process.exit(1);
  }
}

seed();