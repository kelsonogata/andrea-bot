const { GoogleSpreadsheet } = require("google-spreadsheet");
const { JWT } = require("google-auth-library");

const {
  GOOGLE_SERVICE_ACCOUNT_EMAIL,
  GOOGLE_PRIVATE_KEY,
  GOOGLE_SHEET_ID,
} = process.env;

async function salvarLead(dados) {
  const auth = new JWT({
    email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const doc = new GoogleSpreadsheet(GOOGLE_SHEET_ID, auth);
  await doc.loadInfo();

  // Busca ou cria a aba "Leads"
  let sheet = doc.sheetsByTitle["Leads"];
  if (!sheet) {
    sheet = await doc.addSheet({
      title: "Leads",
      headerValues: [
        "Data do contato",
        "Nome paciente",
        "Telefone",
        "Data nascimento",
        "CPF paciente",
        "Email",
        "Endereço",
        "Queixa",
        "Data consulta",
        "Hora",
        "Unidade",
        "1ª Consulta",
        "Agendado por",
        "Nome nota fiscal",
        "CPF nota fiscal",
        "Status",
      ],
    });
  }

  await sheet.addRow({
    "Data do contato":  new Date().toLocaleString("pt-BR"),
    "Nome paciente":    dados.nome_paciente,
    "Telefone":         dados.telefone,
    "Data nascimento":  dados.data_nascimento,
    "CPF paciente":     dados.cpf_paciente,
    "Email":            dados.email,
    "Endereço":         dados.endereco,
    "Queixa":           dados.queixa,
    "Data consulta":    dados.data,
    "Hora":             dados.hora,
    "Unidade":          dados.unidade,
    "1ª Consulta":      dados.primeira_consulta ? "Sim" : "Não",
    "Agendado por":     dados.responsavel || "",
    "Nome nota fiscal": dados.nome_pagador || dados.nome_paciente,
    "CPF nota fiscal":  dados.cpf_pagador || dados.cpf_paciente,
    "Status":           "Agendado",
  });

  console.log(`📊 Lead salvo: ${dados.nome_paciente}`);
}

module.exports = { salvarLead };
