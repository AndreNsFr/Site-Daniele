export function formatDateBR(date) {
  const d = new Date(date + 'T00:00:00-03:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateTimeBR(date, time) {
  const d = new Date(`${date}T${time}-03:00`);
  return d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function getDayOfWeekBR(date) {
  const d = new Date(date + 'T00:00:00-03:00');
  const dias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  return dias[d.getDay()];
}

export function addDays(date, days) {
  const d = new Date(date + 'T00:00:00-03:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const FUSO_ESTUDIO = 'America/Sao_Paulo';

export function hojeBR(deslocamentoDias = 0) {
  const d = new Date(Date.now() + deslocamentoDias * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString('en-CA', { timeZone: FUSO_ESTUDIO });
}

export function agoraMinutosBR() {
  const [h, m] = new Date().toLocaleTimeString('pt-BR', { timeZone: FUSO_ESTUDIO, hour: '2-digit', minute: '2-digit', hour12: false }).split(':').map(Number);
  return h * 60 + m;
}

export function isPastDate(date) {
  return date < hojeBR();
}

export function isToday(date) {
  return date === hojeBR();
}

export function parseTimeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function formatMinutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}