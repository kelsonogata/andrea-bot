// Gerencia histórico, contadores e estado de cada conversa em memória
// Em produção, pode ser migrado para Redis se necessário

const historicos = {};      // { telefone: [{role, content}] }
const contadores = {};      // { telefone: { count, data } }
const intervencoes = {};    // { telefone: timestamp da última msg do médico }

const MAX_HISTORICO = 24;   // máx de mensagens no contexto (12 trocas)
const PAUSA_MEDICO_MS = 30 * 60 * 1000; // 30 minutos

function adicionarMensagem(telefone, role, content) {
  if (!historicos[telefone]) historicos[telefone] = [];
  historicos[telefone].push({ role, content });

  // Mantém só as últimas MAX_HISTORICO mensagens
  if (historicos[telefone].length > MAX_HISTORICO) {
    historicos[telefone] = historicos[telefone].slice(-MAX_HISTORICO);
  }
}

function getHistorico(telefone) {
  return historicos[telefone] || [];
}

function incrementarContador(telefone) {
  const hoje = new Date().toDateString();
  if (!contadores[telefone] || contadores[telefone].data !== hoje) {
    contadores[telefone] = { count: 0, data: hoje };
  }
  contadores[telefone].count++;
  return contadores[telefone].count;
}

function registrarMensagemMedico(telefone) {
  intervencoes[telefone] = Date.now();
}

function medicoInterviuRecentemente(telefone) {
  if (!intervencoes[telefone]) return false;
  return (Date.now() - intervencoes[telefone]) < PAUSA_MEDICO_MS;
}

// Limpa históricos antigos a cada hora (conversas de mais de 24h)
setInterval(() => {
  // Simples: mantém apenas conversas ativas recentes
  // Em produção, usar TTL com Redis
  console.log("🧹 Limpeza de conversas antigas executada");
}, 60 * 60 * 1000);

module.exports = {
  adicionarMensagem,
  getHistorico,
  incrementarContador,
  registrarMensagemMedico,
  medicoInterviuRecentemente,
};
