export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).json({ ok: true, mensagem: 'Webhook ativo' });
  }

  try {
    const body = req.body || {};
    const query = req.query || {};

    const topic = body.type || query.type || query.topic || '';
    const paymentId =
      body?.data?.id ||
      query['data.id'] ||
      (topic === 'payment' ? body.id || query.id : null);

    if (!paymentId) {
      return res.status(200).json({ ok: true, ignorado: 'Sem paymentId' });
    }

    const resposta = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`
      }
    });

    const pagamento = await resposta.json();

    if (!resposta.ok) {
      return res.status(200).json({
        ok: false,
        statusConsulta: resposta.status,
        erro: pagamento?.message || 'Falha ao consultar pagamento'
      });
    }

    const status = pagamento.status;
    const aprovado = status === 'approved';

    return res.status(200).json({
      ok: true,
      paymentId: pagamento.id,
      status,
      aprovado,
      valor: pagamento.transaction_amount,
      formaPagamento: pagamento.payment_method_id,
      referenciaExterna: pagamento.external_reference || null
    });
  } catch (erro) {
    return res.status(200).json({
      ok: false,
      erro: erro.message || 'Erro interno no webhook'
    });
  }
}
