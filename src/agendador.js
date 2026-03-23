const { enviarMensagem } = require("./zapi");

// Fila de mensagens agendadas: { id, telefone, mensagem, dispararEm (timestamp) }
const fila = [];

const ENDERECO = {
  "Vila Olímpia": "Rua Gomes de Carvalho, 1356 — 5º Andar — Vila Olímpia, SP — CEP 04547-000",
  "Santo André":  "Av. Portugal, 1285 — 2º e 3º Pavimento — Centro, Santo André/SP",
};

function programar(telefone, agendamento) {
  const { nome_paciente, data, hora, unidade, primeira_consulta } = agendamento;
  const endereco = ENDERECO[unidade] || ENDERECO["Vila Olímpia"];
  const primeiroNome = nome_paciente.split(" ")[0];

  // Parse da data/hora da consulta
  const [dia, mes, ano] = data.split("/");
  const [h, m] = hora.split(":");
  const dtConsulta = new Date(ano, mes - 1, dia, parseInt(h), parseInt(m));

  // ── 1. CONFIRMAÇÃO (imediata — já enviada pelo server.js via IA)
  // ── 2. FORMULÁRIO (imediato — só 1ª consulta — já enviado pelo server.js via IA)

  // ── 3. VÉSPERA — 10h do dia anterior ──────────────────────────────────────
  const vespera = new Date(dtConsulta);
  vespera.setDate(vespera.getDate() - 1);
  vespera.setHours(10, 0, 0, 0);
  if (vespera > new Date()) {
    fila.push({
      id: `vespera_${telefone}_${data}`,
      telefone,
      dispararEm: vespera.getTime(),
      mensagem:
        `Olá, ${primeiroNome}! Passando para lembrar que amanhã você tem consulta com o Dr. Kelson 😊\n\n` +
        `📅 ${data} às ${hora}\n` +
        `📍 ${endereco}\n\n` +
        `Lembretes:\n` +
        `• Venha com roupa leve e confortável 👕\n` +
        `• Traga seus exames se tiver\n` +
        `• Chegue 30 minutos antes\n\n` +
        `Até amanhã! 🤝`,
    });
  }

  // ── 4. DIA DA CONSULTA — 7h30 ─────────────────────────────────────────────
  const diaConsulta = new Date(dtConsulta);
  diaConsulta.setHours(7, 30, 0, 0);
  if (diaConsulta > new Date()) {
    fila.push({
      id: `dia_${telefone}_${data}`,
      telefone,
      dispararEm: diaConsulta.getTime(),
      mensagem:
        `Bom dia, ${primeiroNome}! Hoje é o dia da sua consulta com o Dr. Kelson 😊\n\n` +
        `⏰ ${hora}  📍 ${endereco}\n\n` +
        `Qualquer dúvida de última hora é só chamar aqui. Até logo! 👋`,
    });
  }

  // ── 5. PÓS-CONSULTA — 15 min após o horário da consulta ──────────────────
  const posConsulta = new Date(dtConsulta.getTime() + 15 * 60 * 1000);
  if (posConsulta > new Date()) {
    fila.push({
      id: `pos_${telefone}_${data}`,
      telefone,
      dispararEm: posConsulta.getTime(),
      mensagem:
        `Olá, ${primeiroNome}! Tudo bem com a consulta? 😊\n\n` +
        `Este canal fica aberto para qualquer dúvida que surgir sobre as orientações do Dr. Kelson!\n\n` +
        `Em breve o doutor vai encaminhar por aqui seus documentos (receitas, pedidos de exame e outros). Fique de olho 📄\n\n` +
        `Enquanto isso: você prefere efetuar o pagamento por Pix ou cartão de crédito? 😊`,
    });
  }

  // ── 6. FOLLOW-UP D+1 — 10h do dia seguinte ────────────────────────────────
  const dPlus1 = new Date(dtConsulta);
  dPlus1.setDate(dPlus1.getDate() + 1);
  dPlus1.setHours(10, 0, 0, 0);
  if (dPlus1 > new Date()) {
    fila.push({
      id: `dplus1_${telefone}_${data}`,
      telefone,
      dispararEm: dPlus1.getTime(),
      mensagem:
        `Olá, ${primeiroNome}! Espero que a consulta com o Dr. Kelson tenha sido muito proveitosa 🙏\n\n` +
        `Se tiver qualquer dúvida sobre as orientações médicas, pode me chamar aqui!\n\n` +
        `Sobre retorno: é feito normalmente por telemedicina — bem mais prático 😊 ` +
        `Se for necessária nova avaliação presencial ou procedimento, é só me avisar que verifico os horários disponíveis. Estou aqui!`,
    });
  }

  console.log(`⏰ ${fila.filter(f => f.telefone === telefone).length} mensagens agendadas para ${nome_paciente}`);
}

// ─── Loop principal — verifica a fila a cada minuto ──────────────────────────
const enviados = new Set(); // evita duplicatas

function iniciar() {
  console.log("⏰ Agendador de mensagens iniciado");

  setInterval(async () => {
    const agora = Date.now();

    for (const item of fila) {
      if (item.dispararEm <= agora && !enviados.has(item.id)) {
        enviados.add(item.id);
        try {
          await enviarMensagem(item.telefone, item.mensagem);
          console.log(`📤 Mensagem automática enviada: ${item.id}`);
        } catch (err) {
          console.error(`Erro ao enviar mensagem agendada ${item.id}:`, err.message);
          enviados.delete(item.id); // retry na próxima
        }
      }
    }

    // Limpa itens antigos da fila (mais de 48h)
    const limite = agora - 48 * 60 * 60 * 1000;
    fila.splice(0, fila.length, ...fila.filter(f => f.dispararEm > limite));

  }, 60 * 1000); // verifica a cada 1 minuto
}

module.exports = { agendador: { programar, iniciar } };
