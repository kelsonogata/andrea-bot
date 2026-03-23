const axios = require("axios");

const {
  ZAPI_INSTANCE_ID,
  ZAPI_TOKEN,
  ZAPI_CLIENT_TOKEN,
} = process.env;

async function enviarMensagem(telefone, mensagem) {
  const url = `https://api.z-api.io/instances/${ZAPI_INSTANCE_ID}/token/${ZAPI_TOKEN}/send-text`;
  try {
    await axios.post(
      url,
      { phone: telefone, message: mensagem },
      { headers: { "Client-Token": ZAPI_CLIENT_TOKEN } }
    );
  } catch (err) {
    console.error(`Erro ao enviar mensagem para ${telefone}:`, err.message);
  }
}

module.exports = { enviarMensagem };
