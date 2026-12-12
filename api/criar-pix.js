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
    const rawAmount =
      bodyData.amount ?? bodyData.transaction_amount ?? bodyData.valor ?? bodyData.total;
    const numericAmount = Number(String(rawAmount ?? "").replace(",", "."));

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor do Pix inválido", received: rawAmount });
    }

    const body = {
      amount: Math.round(numericAmount * 100),
      description: String(bodyData.description || bodyData.descricao || "Venda PDV Pix"),
      additional_info: {
        external_reference: `pdv-pix-${Date.now()}`,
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
        error: `Mercado Pago recusou na Point: ${data.message || JSON.stringify(data)}`,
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
      error: "Falha interna ao enviar cobrança para a Point",
      details: err.message,
    });
  }
}
