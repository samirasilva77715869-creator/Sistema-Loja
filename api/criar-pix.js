export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { valor, descricao, pedidoId } = req.body;

    const resposta = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`,
        'X-Idempotency-Key': String(pedidoId || Date.now())
      },
      body: JSON.stringify({
        transaction_amount: Number(valor),
        description: descricao || 'Venda Atelier Pimenta Rosa',
        payment_method_id: 'pix',
        payer: {
          email: 'cliente@atelierpimentarosa.com.br'
        }
      })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      return res.status(resposta.status).json({
        error: dados?.message || 'Erro ao gerar Pix no Mercado Pago'
      });
    }

    const pixInfo = dados?.point_of_interaction?.transaction_data || {};

    return res.status(200).json({
      id: dados.id,
      status: dados.status,
      qr_code: pixInfo.qr_code,
      qr_code_base64: pixInfo.qr_code_base64,
      ticket_url: pixInfo.ticket_url
    });
  } catch (erro) {
    return res.status(500).json({ error: erro.message || 'Erro interno no servidor' });
  }
}
