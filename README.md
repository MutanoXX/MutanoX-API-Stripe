# MutanoX API - Stripe Integration

API para receber webhooks da Stripe e enviar mensagens decoradas para o Discord.

## Funcionalidades

- ✅ Recebe webhooks da Stripe
- ✅ Verifica assinatura de segurança
- ✅ Processa diferentes tipos de eventos
- ✅ Cria embeds decorados para o Discord
- ✅ Envia notificações em tempo real

## Eventos Suportados

- `payment_intent.succeeded` - Pagamento aprovado
- `payment_intent.payment_failed` - Pagamento falhou
- `payment_intent.canceled` - Pagamento cancelado
- `invoice.payment_succeeded` - Fatura paga
- `invoice.payment_failed` - Fatura não paga
- `customer.subscription.created` - Assinatura criada
- `customer.subscription.deleted` - Assinatura cancelada
- `customer.subscription.updated` - Assinatura atualizada
- `checkout.session.completed` - Checkout finalizado

## Configuração

### 1. Variáveis de Ambiente

Copie o arquivo `.env.example` para `.env` e configure as seguintes variáveis:

```env
STRIPE_SECRET_KEY=sk_test_... (sua chave secreta da Stripe)
STRIPE_WEBHOOK_SECRET=whsec_... (seu webhook secret da Stripe)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/... (seu webhook do Discord)
```

### 2. Como obter as variáveis:

#### Stripe Secret Key:
1. Acesse o [Dashboard da Stripe](https://dashboard.stripe.com/)
2. Vá para Developers > API keys
3. Copie a chave secreta (começa com `sk_test_` para teste ou `sk_live_` para produção)

#### Stripe Webhook Secret:
1. No Dashboard da Stripe, vá para Developers > Webhooks
2. Adicione um novo webhook apontando para: `https://seu-dominio.vercel.app/api/webhook`
3. Selecione os eventos que deseja receber
4. Copie o "Signing secret" (começa com `whsec_`)

#### Discord Webhook URL:
1. No seu servidor Discord, vá para Configurações do Canal > Integrações
2. Crie um novo Webhook
3. Copie a URL do webhook

## Deploy na Vercel

1. Faça upload do projeto para a Vercel
2. Configure as variáveis de ambiente no painel da Vercel
3. Configure o webhook na Stripe apontando para: `https://seu-projeto.vercel.app/api/webhook`

## Estrutura do Projeto

```
MutanoX-API-Stripe/
├── api/
│   └── webhook.js          # Handler principal do webhook
├── package.json            # Dependências do projeto
├── .env.example           # Exemplo de variáveis de ambiente
└── README.md              # Documentação
```

## Exemplo de Mensagem no Discord

A API envia mensagens formatadas com:

- 🎨 Cores diferentes por tipo de evento
- 📊 Informações relevantes do evento
- 🔗 IDs e links úteis
- ⏰ Timestamp automático
- 🎯 Formatação profissional

## Segurança

- ✅ Verificação de assinatura do webhook
- ✅ Tratamento de erros robusto
- ✅ Logs detalhados para debugging
- ✅ Respostas HTTP adequadas