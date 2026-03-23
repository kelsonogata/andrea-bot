const express = require("express");
const app = express();
app.use(express.json());

const { enviarMensagem } = require("./zapi");
const { responderComIA } = require("./ia");
const { salvarLead } = require("./sheets");
const { criarEvento } = require("./calendar");
const { agendador } = require("./agendador");
const conversas = require("./conversas");

const { MY_WHATSAPP_NUMBER, PORT = 3000 } = process.env;

// ─── WEBHOOK PRINCIPAL ────────────────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // responde imediatamente ao Z-API

  try {
    const body = req.body;
    const telefone = body.phone;
    const fromMe = body.fromMe;
    const texto = body.text?.message || body.caption || "";

    if (!telefone || !texto) return;

    // ── Se foi o Dr. Kelson quem mandou: registra e aguarda 30min ──────────
    if (fromMe) {
      conversas.registrarMensagemMedico(telefone);
      console.log(`👨‍⚕️ Dr. Kelson interveio em [${telefone}] — Andrea pausa 30min`);
      return;
    }

    // ── Verifica se Dr. Kelson interveio recentemente (30min) ──────────────
    if (conversas.medicoInterviuRecentemente(telefone)) {
      console.log(`⏸️  [${telefone}] Andrea pausada (Dr. Kelson falou há menos de 30min)`);
      return;
    }

    // ── Verifica limite diário de mensagens ────────────────────────────────
    const count = conversas.incrementarContador(telefone);
    if (count > 50) {
      if (count === 51) {
        await enviarMensagem(telefone,
          "Percebo que trocamos muitas mensagens hoje 😊 Para garantir que você seja atendido da melhor forma, " +
          "sugiro que continuemos nossa conversa amanhã ou que entre em contato diretamente pelo (11) 99768-1111. Até logo! 🙏"
        );
      }
      return;
    }

    console.log(`📩 [${telefone}] ${texto}`);

    // ── Adiciona mensagem ao histórico ─────────────────────────────────────
    conversas.adicionarMensagem(telefone, "user", texto);

    // ── Chama a IA ─────────────────────────────────────────────────────────
    const { resposta, agendamento } = await responderComIA(
      telefone,
      conversas.getHistorico(telefone)
    );

    // ── Se a IA identificou um agendamento completo ────────────────────────
    if (agendamento) {
      try {
        agendamento.telefone = telefone;

        // Salva no Google Sheets
        await salvarLead(agendamento);

        // Cria evento no Google Calendar
        const unidade = agendamento.unidade || "Vila Olímpia";
        await criarEvento(agendamento);

        // Agenda mensagens automáticas
        agendador.programar(telefone, agendamento);

        // Avisa o Dr. Kelson
        const primeiravez = agendamento.primeira_consulta ? "🆕 Primeira consulta" : "🔄 Retorno";
        const aviso =
          `🔔 *Novo agendamento!* ${primeiravez}\n\n` +
          `👤 *Paciente:* ${agendamento.nome_paciente}\n` +
          `📱 *Telefone:* ${telefone}\n` +
          `🦴 *Queixa:* ${agendamento.queixa}\n` +
          `📅 *Data/Hora:* ${agendamento.data} às ${agendamento.hora}\n` +
          `📍 *Unidade:* ${unidade}\n` +
          (agendamento.responsavel ? `👥 *Agendado por:* ${agendamento.responsavel}\n` : "") +
          (agendamento.nome_pagador ? `🧾 *Nota fiscal p/:* ${agendamento.nome_pagador} (CPF: ${agendamento.cpf_pagador})\n` : "");

        await enviarMensagem(MY_WHATSAPP_NUMBER, aviso);
        console.log(`✅ Agendamento registrado: ${agendamento.nome_paciente}`);
      } catch (err) {
        console.error("Erro ao processar agendamento:", err.message);
      }
    }

    // ── Adiciona resposta ao histórico e envia ─────────────────────────────
    conversas.adicionarMensagem(telefone, "assistant", resposta);
    await enviarMensagem(telefone, resposta);
    console.log(`✉️  [${telefone}] Resposta enviada`);

  } catch (err) {
    console.error("Erro no webhook:", err.message);
  }
});

// Health check
app.get("/", (req, res) => res.json({ status: "Andrea online 🤖", hora: new Date().toLocaleString("pt-BR") }));

app.listen(PORT, () => {
  console.log(`🚀 Andrea rodando na porta ${PORT}`);
  agendador.iniciar();
});
