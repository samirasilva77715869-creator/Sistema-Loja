export default async function handler(req, res) {
    if (req.method !== 'POST') {
          return res.status(405).json({ error: 'Método não permitido' });
    }

  try {
        const { titulo, preco, quantidade = 1, pedidoId } = req.body;

      const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
              method: 'POST',
              headers: {
                        'Authorization': `Bearer ${process.env.MP_ACCESS_TOKEN}`,
                        'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                        items: [
                          {
                                        title: titulo || 'Pedido Atelier Pimenta Rosa',
                                        quantity: Number(quantidade),
                                        unit_price: Number(preco),
                                        currency_id: 'BRL'
                          }
                                  ],
                        external_reference: String(pedidoId || ''),
                        notification_url: `https://${req.headers.host}/api/webhook`
              })
      });

      const data = await response.json();

      if (!response.ok) {
              return res.status(response.status).json({ error: data });
      }

      return res.status(200).json({
              id: data.id,
              init_point: data.init_point
                            });
  } catch (error) {
        return res.status(500).json({ error: 'Erro ao criar pagamento no Mercado Pago' });
  }
}
