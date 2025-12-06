const stripe = require('stripe');
const axios = require('axios');

// Inicializa o Stripe com a chave secreta
const stripeClient = stripe(process.env.STRIPE_SECRET_KEY);

// Webhook URL do Discord
const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

// Endpoint secret do Stripe para verificar a assinatura
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

// Sistema de cores e temas avançados
const THEME_CONFIG = {
  colors: {
    'payment_intent.succeeded': 0x10B981, // Verde esmeralda
    'payment_intent.payment_failed': 0xEF4444, // Vermelho vibrante
    'payment_intent.canceled': 0xF59E0B, // Âmbar
    'invoice.payment_succeeded': 0x10B981, // Verde esmeralda
    'invoice.payment_failed': 0xEF4444, // Vermelho vibrante
    'customer.subscription.created': 0x3B82F6, // Azul royal
    'customer.subscription.deleted': 0x8B5CF6, // Violeta
    'customer.subscription.updated': 0xF59E0B, // Âmbar
    'checkout.session.completed': 0x10B981, // Verde esmeralda
    default: 0x6B7280 // Cinza neutro
  },
  icons: {
    success: '✅',
    failed: '❌',
    warning: '⚠️',
    info: 'ℹ️',
    money: '💰',
    user: '👤',
    calendar: '📅',
    chart: '📊',
    card: '💳',
    invoice: '🧾',
    cart: '🛒',
    refresh: '🔄',
    rocket: '🚀',
    crown: '👑',
    fire: '🔥',
    star: '⭐'
  }
};

// Função para formatar moeda com estilo
function formatCurrency(amount, currency) {
  const symbols = {
    USD: '$',
    EUR: '€',
    BRL: 'R$',
    GBP: '£'
  };
  const symbol = symbols[currency?.toUpperCase()] || currency?.toUpperCase() || '$';
  return `${symbol}${(amount / 100).toFixed(2)}`;
}

// Função para criar badges de status
function createStatusBadge(status, type = 'default') {
  const badges = {
    succeeded: { text: '✅ APROVADO', color: '🟢' },
    failed: { text: '❌ FALHOU', color: '🔴' },
    canceled: { text: '⚠️ CANCELADO', color: '🟡' },
    active: { text: '✅ ATIVA', color: '🟢' },
    incomplete: { text: '⏳ INCOMPLETO', color: '🟡' },
    trialing: { text: '🎯 TESTE', color: '🔵' },
    past_due: { text: '⚠️ ATRASADO', color: '🟠' },
    unpaid: { text: '❌ NÃO PAGO', color: '🔴' },
    paid: { text: '✅ PAGO', color: '🟢' },
    open: { text: '📋 ABERTO', color: '🔵' },
    draft: { text: '📝 RASCUNHO', color: '⚪' },
    void: { text: '🚫 NULO', color: '⚫' }
  };
  return badges[status] || { text: status?.toUpperCase() || 'DESCONHECIDO', color: '⚪' };
}

// Sistema avançado de formatação contextual
function createContextualActions(eventType, objectId) {
  const actions = {
    'payment_intent.succeeded': [
      { label: '💳 Ver Pagamento', url: `https://dashboard.stripe.com/payments/${objectId}` },
      { label: '🧾 Ver Fatura', url: `https://dashboard.stripe.com/invoices?payment=${objectId}` }
    ],
    'payment_intent.payment_failed': [
      { label: '🔍 Investigar Falha', url: `https://dashboard.stripe.com/payments/${objectId}` },
      { label: '📧 Contatar Cliente', url: '#' }
    ],
    'customer.subscription.created': [
      { label: '👤 Ver Cliente', url: `https://dashboard.stripe.com/customers/${objectId}` },
      { label: '🔄 Gerenciar Assinatura', url: `https://dashboard.stripe.com/subscriptions` }
    ],
    'customer.subscription.deleted': [
      { label: '📊 Análise de Cancelamento', url: `https://dashboard.stripe.com/subscriptions` },
      { label: '🎯 Ofertas de Retenção', url: '#' }
    ],
    'checkout.session.completed': [
      { label: '🛒 Ver Pedido', url: `https://dashboard.stripe.com/checkouts/${objectId}` },
      { label: '📦 Rastreamento', url: '#' }
    ]
  };
  
  return actions[eventType] || [
    { label: '🔍 Ver no Dashboard', url: `https://dashboard.stripe.com/search?q=${objectId}` }
  ];
}

// Função para criar indicadores visuais de performance
function createPerformanceIndicator(eventType, data) {
  const indicators = {
    'payment_intent.succeeded': {
      icon: '🚀',
      text: 'Performance Excelente',
      color: 0x10B981
    },
    'payment_intent.payment_failed': {
      icon: '⚠️',
      text: 'Atenção Necessária',
      color: 0xEF4444
    },
    'customer.subscription.created': {
      icon: '🎉',
      text: 'Crescimento Positivo',
      color: 0x3B82F6
    }
  };
  
  return indicators[eventType] || {
    icon: '📊',
    text: 'Evento Processado',
    color: 0x6B7280
  };
}

// Função para criar tabela de valores
function createValueTable(data) {
  const rows = data.map(row => `| ${row.label} | ${row.value} |`).join('\n');
  const header = '| Campo | Valor |\n|---|---|';
  return `\`\`\`\n${header}\n${rows}\n\`\`\``;
}

// Função principal para criar embed decorado para o Discord
function createStripeEmbed(eventType, eventData) {
  const colors = THEME_CONFIG.colors;
  const icons = THEME_CONFIG.icons;
  
  // Extrair informações do evento
  const objectId = eventData.data.object.id;
  const createdDate = new Date(eventData.created * 1000);
  
  // Determinar o tipo e ícone principal
  let eventIcon, eventTitle, eventDescription;
  
  switch (eventType) {
    case 'payment_intent.succeeded':
      eventIcon = icons.success;
      eventTitle = 'Pagamento Aprovado';
      eventDescription = 'Transação processada com sucesso!';
      break;
    case 'payment_intent.payment_failed':
      eventIcon = icons.failed;
      eventTitle = 'Pagamento Falhou';
      eventDescription = 'Não foi possível processar a transação.';
      break;
    case 'payment_intent.canceled':
      eventIcon = icons.warning;
      eventTitle = 'Pagamento Cancelado';
      eventDescription = 'O cliente cancelou a transação.';
      break;
    case 'invoice.payment_succeeded':
      eventIcon = icons.success;
      eventTitle = 'Fatura Paga';
      eventDescription = 'Fatura liquidada com sucesso!';
      break;
    case 'invoice.payment_failed':
      eventIcon = icons.failed;
      eventTitle = 'Falha no Pagamento da Fatura';
      eventDescription = 'Não foi possível processar o pagamento.';
      break;
    case 'customer.subscription.created':
      eventIcon = icons.rocket;
      eventTitle = 'Nova Assinatura Criada';
      eventDescription = 'Bem-vindo! Nova assinatura ativada.';
      break;
    case 'customer.subscription.deleted':
      eventIcon = icons.failed;
      eventTitle = 'Assinatura Cancelada';
      eventDescription = 'A assinatura foi encerrada.';
      break;
    case 'customer.subscription.updated':
      eventIcon = icons.refresh;
      eventTitle = 'Assinatura Atualizada';
      eventDescription = 'Alterações aplicadas na assinatura.';
      break;
    case 'checkout.session.completed':
      eventIcon = icons.cart;
      eventTitle = 'Checkout Finalizado';
      eventDescription = 'Pedido concluído com sucesso!';
      break;
    default:
      eventIcon = icons.info;
      eventTitle = 'Evento Stripe';
      eventDescription = `Evento recebido: ${eventType}`;
  }

  const embed = {
    title: `${eventIcon} ${eventTitle}`,
    description: eventDescription,
    color: colors[eventType] || colors.default,
    timestamp: new Date().toISOString(),
    footer: {
      text: `MutanoX API • Stripe Integration • Event ID: ${eventData.id.substring(0, 8)}...`,
      icon_url: 'https://img.icons8.com/color/96/stripe.png'
    },
    thumbnail: {
      url: 'https://img.icons8.com/color/200/stripe.png'
    },
    fields: [
      {
        name: '🔍 **DETALHES DO EVENTO**',
        value: `\`\``\nTipo: ${eventType}\nID: ${objectId}\nData: ${createdDate.toLocaleString('pt-BR')}\n\`\``,
        inline: false
      }
    ]
  };

  // Adiciona informações específicas baseadas no tipo de evento
  switch (eventType) {
    case 'payment_intent.succeeded':
    case 'payment_intent.payment_failed':
    case 'payment_intent.canceled':
      const paymentIntent = eventData.data.object;
      const paymentStatus = createStatusBadge(paymentIntent.status);
      
      embed.fields.push(
        {
          name: `${icons.card} **INFORMAÇÕES DO PAGAMENTO**`,
          value: createValueTable([
            { label: '💳 ID da Transação', value: `\`${paymentIntent.id}\`` },
            { label: '💰 Valor', value: `**${formatCurrency(paymentIntent.amount, paymentIntent.currency)}**` },
            { label: '📧 Email', value: paymentIntent.receipt_email || 'Não informado' },
            { label: '📊 Status', value: `${paymentStatus.color} ${paymentStatus.text}` }
          ]),
          inline: false
        },
        {
          name: `${icons.chart} **DETALHES ADICIONAIS**`,
          value: `\`\`\`\nMétodo: ${paymentIntent.payment_method_types?.[0] || 'Não especificado'}\nÚltima Atualização: ${new Date(paymentIntent.created * 1000).toLocaleString('pt-BR')}\nConfirmação: ${paymentIntent.confirmation_method || 'automatic'}\n\`\`\``,
          inline: false
        }
      );
      break;

    case 'invoice.payment_succeeded':
    case 'invoice.payment_failed':
      const invoice = eventData.data.object;
      const invoiceStatus = createStatusBadge(invoice.status);
      
      embed.fields.push(
        {
          name: `${icons.invoice} **DETALHES DA FATURA**`,
          value: createValueTable([
            { label: '🧾 ID da Fatura', value: `\`${invoice.id}\`` },
            { label: '💰 Valor Pago', value: `**${formatCurrency(invoice.amount_paid, invoice.currency)}**` },
            { label: '💰 Valor Total', value: formatCurrency(invoice.total, invoice.currency) },
            { label: '📊 Status', value: `${invoiceStatus.color} ${invoiceStatus.text}` }
          ]),
          inline: false
        },
        {
          name: `${icons.calendar} **INFORMAÇÕES DE VENCIMENTO**`,
          value: `\`\`\`\nData Emissão: ${new Date(invoice.created * 1000).toLocaleDateString('pt-BR')}\nData Vencimento: ${invoice.due_date ? new Date(invoice.due_date * 1000).toLocaleDateString('pt-BR') : 'Não definida'}\nPeríodo: ${invoice.period_start ? new Date(invoice.period_start * 1000).toLocaleDateString('pt-BR') : 'N/A'} - ${invoice.period_end ? new Date(invoice.period_end * 1000).toLocaleDateString('pt-BR') : 'N/A'}\n\`\`\``,
          inline: false
        },
        {
          name: `${icons.user} **CLIENTE**`,
          value: `\`\`\`\nEmail: ${invoice.customer_email || 'Não informado'}\nID Cliente: ${invoice.customer}\n\`\`\``,
          inline: false
        }
      );
      break;

    case 'customer.subscription.created':
    case 'customer.subscription.deleted':
    case 'customer.subscription.updated':
      const subscription = eventData.data.object;
      const subStatus = createStatusBadge(subscription.status);
      const price = subscription.items.data[0]?.price;
      
      embed.fields.push(
        {
          name: `${icons.refresh} **INFORMAÇÕES DA ASSINATURA**`,
          value: createValueTable([
            { label: '🔄 ID da Assinatura', value: `\`${subscription.id}\`` },
            { label: '👤 ID Cliente', value: `\`${subscription.customer}\`` },
            { label: '📊 Status', value: `${subStatus.color} ${subStatus.text}` },
            { label: '💰 Valor', value: price ? `**${formatCurrency(price.unit_amount, subscription.currency)}/${price.recurring.interval}**` : 'Não disponível' }
          ]),
          inline: false
        },
        {
          name: `${icons.calendar} **PERÍODO DA ASSINATURA**`,
          value: `\`\`\`\nInício: ${new Date(subscription.current_period_start * 1000).toLocaleDateString('pt-BR')}\nTérmino: ${new Date(subscription.current_period_end * 1000).toLocaleDateString('pt-BR')}\nDias Restantes: ${Math.ceil((subscription.current_period_end * 1000 - Date.now()) / (1000 * 60 * 60 * 24))}\n\`\`\``,
          inline: false
        },
        {
          name: `${icons.star} **DETALHES DO PLANO**`,
          value: `\`\`\`\nProduto: ${price?.product || 'Não especificado'}\nTipo: ${price?.type || 'unknown'}\nModo: ${price?.recurring?.usage_type || 'licensed'}\n\`\`\``,
          inline: false
        }
      );
      break;

    case 'checkout.session.completed':
      const session = eventData.data.object;
      const paymentStatus = createStatusBadge(session.payment_status);
      
      embed.fields.push(
        {
          name: `${icons.cart} **INFORMAÇÕES DO CHECKOUT**`,
          value: createValueTable([
            { label: '🛒 ID da Sessão', value: `\`${session.id}\`` },
            { label: '💰 Valor Total', value: `**${formatCurrency(session.amount_total, session.currency)}**` },
            { label: '💰 Subtotal', value: formatCurrency(session.amount_subtotal, session.currency) },
            { label: '📊 Status Pagamento', value: `${paymentStatus.color} ${paymentStatus.text}` }
          ]),
          inline: false
        },
        {
          name: `${icons.user} **DADOS DO CLIENTE**`,
          value: `\`\`\`\nNome: ${session.customer_details?.name || 'Não informado'}\nEmail: ${session.customer_details?.email || 'Não informado'}\nTelefone: ${session.customer_details?.phone || 'Não informado'}\n\`\`\``,
          inline: false
        },
        {
          name: `${icons.chart} **DETALHES DA TRANSAÇÃO**`,
          value: `\`\`\`\nModo: ${session.mode || 'payment'}\nMoeda: ${session.currency?.toUpperCase() || 'USD'}\nSucesso: ${session.success_url ? 'Sim' : 'Não'}\nCancelamento: ${session.cancel_url ? 'Sim' : 'Não'}\n\`\`\``,
          inline: false
        }
      );
      break;

    default:
      embed.fields.push(
        {
          name: `${icons.info} **INFORMAÇÕES DO EVENTO**`,
          value: createValueTable([
            { label: '📋 ID do Evento', value: `\`${eventData.id}\`` },
            { label: '🔗 ID do Objeto', value: `\`${eventData.data.object.id}\`` },
            { label: '📅 Criado em', value: new Date(eventData.created * 1000).toLocaleString('pt-BR') },
            { label: '🔧 Tipo', value: eventType }
          ]),
          inline: false
        }
      );
  }

  return embed;
}

// Função para enviar mensagem para o Discord
async function sendToDiscord(embed, eventType, objectId) {
  try {
    // Obter ações contextuais baseadas no tipo de evento
    const contextualActions = createContextualActions(eventType, objectId);
    const performanceIndicator = createPerformanceIndicator(eventType, {});
    
    // Criar componentes interativos
    const components = contextualActions.map(action => ({
      type: 2,
      label: action.label,
      style: 5, // Link button
      url: action.url
    }));

    // Adicionar componente visual adicional
    const payload = {
      embeds: [
        embed,
        {
          title: `${performanceIndicator.icon} ${performanceIndicator.text}`,
          description: `Ação recomendada: ${contextualActions[0]?.label || 'Revisar no dashboard'}`,
          color: performanceIndicator.color,
          footer: {
            text: 'MutanoX API • Ações Rápidas',
            icon_url: 'https://img.icons8.com/color/48/rocket.png'
          }
        }
      ],
      username: 'MutanoX Stripe Bot',
      avatar_url: 'https://img.icons8.com/color/96/stripe.png',
      components: [
        {
          type: 1,
          components: components
        }
      ]
    };

    const response = await axios.post(DISCORD_WEBHOOK_URL, payload, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Mensagem turbinada com ações contextuais enviada para o Discord');
    return { success: true, status: response.status };
  } catch (error) {
    console.error('❌ Erro ao enviar mensagem para o Discord:', error.message);
    return { success: false, error: error.message };
  }
}

// Handler principal do webhook
export default async function handler(req, res) {
  // Verifica se o método é POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Pega o corpo da requisição como texto
    const body = req.body;
    const signature = req.headers['stripe-signature'];

    // Verifica a assinatura do webhook
    let event;
    try {
      event = stripeClient.webhooks.constructEvent(
        body,
        signature,
        STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('❌ Assinatura do webhook inválida:', err.message);
      return res.status(400).json({ error: 'Invalid signature' });
    }

    console.log(`🔔 Webhook recebido: ${event.type}`);

    // Cria o embed para o Discord
    const embed = createStripeEmbed(event.type, event);

    // Envia para o Discord com ações contextuais
    const discordResult = await sendToDiscord(embed, event.type, event.data.object.id);

    if (discordResult.success) {
      console.log('✅ Webhook processado com sucesso');
      return res.status(200).json({ 
        success: true, 
        message: 'Webhook processed successfully',
        eventType: event.type
      });
    } else {
      console.error('❌ Erro ao processar webhook:', discordResult.error);
      return res.status(500).json({ 
        error: 'Failed to send to Discord',
        details: discordResult.error
      });
    }

  } catch (error) {
    console.error('❌ Erro geral no processamento do webhook:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error.message
    });
  }
}

// Configuração para Vercel
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};