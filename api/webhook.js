export default async function handler(req, res) {
    if (req.method !== 'POST') {
          return res.status(200).send('OK');
    }

  try {
        const paymentId = req.body?.data?.id || req.query?.['data.id'] || req.query?.id;
        const topic = req.body?.type || req.query?.topic;

      if (paymentId && (topic === 'payment' || !topic)) {
              const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
                        headers: {
                                    'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`
                        }
              });

          const payment = await mpResponse.json();

          if (payment.status === 'approved') {
                    const pedidoId = payment.external_reference;
                    // Aqui atualiza o estado do pedido (pedidoId) para "Pago" na sua base de dados
                console.log('Pagamento aprovado para o pedido:', pedidoId);
          }
      }

      return res.status(200).json({ received: true });
  } catch (error) {
        return res.status(500).json({ error: 'Erro no processamento do webhook' });
  }
}
