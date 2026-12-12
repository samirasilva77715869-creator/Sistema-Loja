export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const accessToken = (process.env.MP_ACCESS_TOKEN || "").trim();
  const deviceId = "NEWLAND_N950__N950NCB200473416";

  if (!accessToken) {
    return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  try {
    const { amount, paymentType = "credit_card", installments = 1, description = "Venda PDV" } = req.body || {};
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor da venda inválido" });
    }

    const numInstallments = paymentType === "credit_card" ? (Number(installments) || 1) : 1;

    const payment = {
      type: paymentType,
      installments: numInstallments
    };

    if (paymentType === "credit_card" && numInstallments > 1) {
      payment.installments_cost = "seller";
    }

    const body = {
      amount: Math.round(numericAmount * 100),
      description,
      payment,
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

    const text = await response.text();
    let data = {};
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Mercado Pago recusou: ${data.message || data.error || text}`,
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
      error: `Erro interno: ${err.message}`
    });
  }
}
