export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const accessToken = (process.env.MP_ACCESS_TOKEN || "")
    .trim()
    .replace(/^["']|["']$/g, "");
  const deviceId = "NEWLAND_N950__N950NCB200473416";

  if (!accessToken) {
    return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  try {
    const bodyData = req.body || {};
    const rawAmount = bodyData.amount ?? bodyData.transaction_amount ?? bodyData.valor;
    const numericAmount = Number(String(rawAmount ?? "").replace(",", "."));

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor da venda inválido" });
    }

    const rawType = String(
      bodyData.paymentType ?? bodyData.payment_type ?? bodyData.type ?? ""
    ).toLowerCase();

    const paymentObj = {};
    if (rawType.includes("debit") || rawType.includes("debito") || rawType.includes("débito")) {
      paymentObj.type = "debit_card";
    } else if (rawType.includes("credit") || rawType.includes("credito") || rawType.includes("crédito")) {
      paymentObj.type = "credit_card";
      paymentObj.installments = Number(bodyData.installments) || 1;
      paymentObj.installments_cost = "seller";
    }

    const body = {
      amount: Math.round(numericAmount * 100),
      description: String(bodyData.description || "Venda PDV"),
      ...(Object.keys(paymentObj).length > 0 ? { payment: paymentObj } : {}),
      additional_info: {
        external_reference: `pdv-${Date.now()}`,
        print_on_terminal: true,
      },
    };

    const response = await fetch(
      `https://api.mercadopago.com/point/integration-api/devices/${deviceId}/payment-intents`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Mercado Pago recusou: ${data.message || JSON.stringify(data)}`,
        details: data,
      });
    }

    return res.status(200).json({
      ok: true,
      paymentIntentId: data.id,
      status: data.state,
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Falha interna ao comunicar com o Mercado Pago",
      details: err.message,
    });
  }
}
