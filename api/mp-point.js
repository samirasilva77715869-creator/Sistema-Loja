export default async function handler(req, res) {
      const accessToken = process.env.MP_ACCESS_TOKEN;
      const deviceId = process.env.MP_DEVICE_ID;

  if (!accessToken) {
          return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  if (req.method === "GET") {
          try {
                    const listRes = await fetch("https://api.mercadopago.com/point/integration-api/devices", {
                                headers: { "Authorization": `Bearer ${accessToken}` }
                    });
                    const listData = await listRes.json();
                    return res.status(listRes.status).json(listData);
          } catch (e) {
                    return res.status(500).json({ error: e.message });
          }
  }

  if (req.method !== "POST") {
          return res.status(405).json({ error: "Método não permitido" });
  }

  if (!deviceId) {
          return res.status(500).json({ error: "Falta MP_DEVICE_ID na Vercel" });
  }

  try {
          const { amount, paymentType = "credit_card", installments = 1, description = "Venda PDV" } = req.body || {};
          const numericAmount = Number(amount);

        if (!numericAmount || numericAmount <= 0) {
                  return res.status(400).json({ error: "Valor da venda inválido" });
        }

        const numInstallments = paymentType === "credit_card" ? (Number(installments) || 1) : 1;

        const paymentObj = {
                  type: paymentType,
                  installments: numInstallments
        };

        // O Mercado Pago só aceita installments_cost quando é crédito parcelado (maior que 1x)
        if (paymentType === "credit_card" && numInstallments > 1) {
                  paymentObj.installments_cost = "seller";
        }

        const body = {
                  amount: Math.round(numericAmount * 100),
                  description,
                  payment: paymentObj,
                  additional_info: {
                              external_reference: `pdv-${Date.now()}`,
                              print_on_terminal: true
                  }
        };

        const response = await fetch(
                  `https://api.mercadopago.com/point/integration-api/devices/${deviceId}/payment-intents`,
            {
                        method: "POST",
                        headers: {
                                      "Authorization": `Bearer ${accessToken}`,
                                      "Content-Type": "application/json"
                        },
                        body: JSON.stringify(body)
            }
                );

        const data = await response.json();

        if (!response.ok) {
                  const mpMsg = data?.message || data?.error || JSON.stringify(data);
                  return res.status(response.status).json({
                              error: `Mercado Pago recusou: ${mpMsg}`,
                              details: data
                  });
        }

        return res.status(200).json({
                  ok: true,
                  paymentIntentId: data.id,
                  status: data.state,
                  data
        });
  } catch (err) {
          return res.status(500).json({
                    error: "Falha interna ao comunicar com o Mercado Pago",
                    details: err.message
          });
  }
}
