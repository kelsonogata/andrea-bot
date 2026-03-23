# 🤖 Andrea — Guia de Instalação Completo

Tempo estimado: **60–90 minutos**

---

## PASSO 1 — Chave do Claude (Anthropic)

1. Acesse: https://console.anthropic.com/settings/keys
2. Clique em **"Create Key"**
3. Nomeie como "andrea-bot"
4. Copie a chave — começa com `sk-ant-...`
5. **Guarde em local seguro** (não aparece novamente)

---

## PASSO 2 — Google Cloud (Sheets + Calendar)

### 2.1 Criar projeto

1. Acesse: https://console.cloud.google.com
2. Clique no seletor de projeto no topo → **"Novo projeto"**
3. Nome: `andrea-bot` → **Criar**
4. Selecione o projeto recém-criado

### 2.2 Ativar as APIs necessárias

1. Menu lateral → **"APIs e Serviços" → "Biblioteca"**
2. Pesquise **"Google Sheets API"** → **Ativar**
3. Pesquise **"Google Calendar API"** → **Ativar**

### 2.3 Criar conta de serviço

1. Menu → **"APIs e Serviços" → "Credenciais"**
2. **"Criar credenciais" → "Conta de serviço"**
3. Nome: `andrea-bot` → **Criar e continuar → Concluir**
4. Clique na conta de serviço criada (linha na tabela)
5. Aba **"Chaves" → "Adicionar chave" → "Criar nova chave"**
6. Formato: **JSON** → **Criar**
7. Um arquivo `.json` será baixado — **guarde bem!**

Do arquivo JSON você vai precisar de:
- `client_email` → valor do `GOOGLE_SERVICE_ACCOUNT_EMAIL`
- `private_key` → valor do `GOOGLE_PRIVATE_KEY`

### 2.4 Criar a planilha de leads

1. Acesse: https://sheets.google.com
2. Crie nova planilha → nomeie **"Leads Dr. Kelson Ogata"**
3. Clique em **Compartilhar** (botão azul)
4. No campo de e-mail, cole o `client_email` do arquivo JSON
5. Permissão: **Editor** → Compartilhar
6. Copie o ID da URL (parte entre `/d/` e `/edit`):
   `https://docs.google.com/spreadsheets/d/`**`ESTE_ID`**`/edit`

### 2.5 Compartilhar Google Calendar

1. Acesse: https://calendar.google.com
2. No calendário principal, clique nos **3 pontinhos → "Configurações e compartilhamento"**
3. **"Compartilhar com pessoas específicas" → "+ Adicionar pessoas"**
4. Cole o `client_email` do JSON
5. Permissão: **"Fazer alterações em eventos"** → Enviar
6. Na mesma página (role para baixo): copie o **"ID do calendário"**
   (parece um e-mail: `xxx@group.calendar.google.com` ou use `primary`)

---

## PASSO 3 — Railway (hospedagem do servidor)

1. Acesse: https://railway.app
2. Crie conta (pode usar Google)
3. Clique em **"New Project"**
4. Escolha **"Deploy from GitHub"** (recomendado) ou **"Empty Project"**

### Se usar GitHub (recomendado):
1. Crie um repositório privado no GitHub
2. Faça upload de todos os arquivos deste projeto
3. No Railway, conecte o repositório

### Se usar upload direto:
1. No Railway, escolha **"Deploy from local"**
2. Instale o Railway CLI: `npm install -g @railway/cli`
3. Na pasta do projeto: `railway login` → `railway up`

### Configurar variáveis de ambiente no Railway:
1. No painel do projeto → aba **"Variables"**
2. Adicione cada variável do arquivo `.env.example` com seus valores reais
3. Para o `GOOGLE_PRIVATE_KEY`: cole o valor completo com as quebras de linha

### Pegar a URL pública:
- Após o deploy, Railway gera uma URL tipo: `https://andrea-bot-production.up.railway.app`
- Guarde essa URL para o próximo passo

---

## PASSO 4 — Configurar Webhook no Z-API

1. Acesse o painel Z-API → sua instância
2. Menu **"Webhooks"**
3. Em **"Ao receber mensagem"**, cole:
   ```
   https://SUA-URL-DO-RAILWAY.up.railway.app/webhook
   ```
4. Em **"Ao enviar mensagem"** (para detectar quando você mesmo manda mensagem):
   ```
   https://SUA-URL-DO-RAILWAY.up.railway.app/webhook
   ```
5. **Salvar**

---

## PASSO 5 — Preparar o Google Calendar

1. No seu Google Calendar, crie eventos de teste com:
   - **Título exato:** `Horário livre`
   - **Descrição ou Local:** `Vila Olímpia` ou `Santo André`
   - **Data/hora:** algum horário futuro para teste

A Andrea só enxerga e oferece eventos com exatamente esse título.

---

## PASSO 6 — Testar

1. Acesse a URL do Railway no navegador — deve aparecer:
   `{"status":"Andrea online 🤖",...}`

2. De outro número de WhatsApp, mande uma mensagem para o número conectado no Z-API

3. A Andrea deve responder em alguns segundos

4. Verifique:
   - ✅ Andrea responde
   - ✅ Horários aparecem quando perguntado
   - ✅ Ao agendar: linha criada no Sheets
   - ✅ Evento criado no Calendar
   - ✅ Você recebe o alerta no (15) 98187-1727

---

## Problemas comuns

| Problema | Solução |
|---|---|
| Andrea não responde | Verifique se o webhook está salvo no Z-API e se o Railway está rodando |
| "Nenhum horário livre" | Confirme que criou eventos com o título exato "Horário livre" |
| Erro de Google Sheets | Confirme que compartilhou a planilha com o e-mail da conta de serviço |
| Erro de Calendar | Confirme que compartilhou o calendar com permissão de edição |
| GOOGLE_PRIVATE_KEY inválida | Cole a chave inteira incluindo `-----BEGIN...-----` com as quebras `\n` |

---

## Logs em tempo real no Railway

No painel Railway → seu projeto → aba **"Logs"**
Você verá cada mensagem recebida e enviada em tempo real.

---

Se travar em qualquer passo, copie a mensagem de erro dos Logs do Railway e me envie!
