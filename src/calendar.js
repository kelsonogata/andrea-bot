const { google } = require("googleapis");

const {
  GOOGLE_SERVICE_ACCOUNT_EMAIL,
  GOOGLE_PRIVATE_KEY,
  GOOGLE_CALENDAR_ID = "primary",
} = process.env;

function getAuth() {
  return new google.auth.JWT({
    email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });
}

// ─── Busca eventos "Horário livre" nos próximos 30 dias ───────────────────────
async function buscarHorariosLivres() {
  const calendar = google.calendar({ version: "v3", auth: getAuth() });

  const agora = new Date();
  const limite = new Date();
  limite.setDate(limite.getDate() + 30);

  const res = await calendar.events.list({
    calendarId: GOOGLE_CALENDAR_ID,
    timeMin: agora.toISOString(),
    timeMax: limite.toISOString(),
    q: "Horário livre",
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 20,
  });

  const eventos = res.data.items || [];

  return eventos
    .filter(e => e.summary && e.summary.toLowerCase().includes("horário livre"))
    .map(e => {
      const inicio = new Date(e.start.dateTime || e.start.date);
      const descricao = (e.description || e.location || "").toLowerCase();
      const unidade = descricao.includes("santo andré") ? "Santo André" : "Vila Olímpia";

      return {
        id: e.id,
        data: inicio.toLocaleDateString("pt-BR"),
        hora: inicio.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        unidade,
        inicio,
      };
    });
}

// ─── Cria evento de consulta no Calendar ─────────────────────────────────────
async function criarEvento(agendamento) {
  const calendar = google.calendar({ version: "v3", auth: getAuth() });

  // Parse da data e hora
  const [dia, mes, ano] = agendamento.data.split("/");
  const [hora, min] = agendamento.hora.split(":");
  const inicio = new Date(ano, mes - 1, dia, hora, min);
  const fim = new Date(inicio.getTime() + 60 * 60 * 1000); // 1 hora

  const descricao =
    `Paciente: ${agendamento.nome_paciente}\n` +
    `Tel: ${agendamento.telefone}\n` +
    `Nasc: ${agendamento.data_nascimento}\n` +
    `CPF: ${agendamento.cpf_paciente}\n` +
    `Email: ${agendamento.email}\n` +
    `Queixa: ${agendamento.queixa}\n` +
    (agendamento.responsavel ? `Agendado por: ${agendamento.responsavel}\n` : "") +
    (agendamento.nome_pagador ? `Nota fiscal: ${agendamento.nome_pagador} (${agendamento.cpf_pagador})\n` : "");

  const enderecoUnidade = agendamento.unidade === "Santo André"
    ? "Av. Portugal, 1285 — 2º e 3º Pavimento — Santo André/SP"
    : "Rua Gomes de Carvalho, 1356 — 5º Andar — Vila Olímpia, SP";

  await calendar.events.insert({
    calendarId: GOOGLE_CALENDAR_ID,
    resource: {
      summary: `Consulta — ${agendamento.nome_paciente}`,
      description: descricao,
      location: enderecoUnidade,
      start: { dateTime: inicio.toISOString(), timeZone: "America/Sao_Paulo" },
      end: { dateTime: fim.toISOString(), timeZone: "America/Sao_Paulo" },
    },
  });

  console.log(`📅 Evento criado: ${agendamento.nome_paciente} em ${agendamento.data} às ${agendamento.hora}`);
}

module.exports = { buscarHorariosLivres, criarEvento };
