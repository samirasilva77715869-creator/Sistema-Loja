export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const accessToken = (process.env.MP_ACCESS_TOKEN || "").trim().replace(/^["']|["']$/g, "");
  const deviceId = "NEWLAND_N950__N950NCB200473416";

  if (!accessToken) {
    return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  try {
    const {
      amount,
      paymentType = "credit_card",
      installments = 1,
      description = "Venda PDV",
    } = req.body || {};

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor da venda inválido" });
    }

    // Traduz o tipo enviado pelo sistema para o formato exato da maquininha Point
    const tipoNormalizado = String(paymentType).toLowerCase();
    let mpPaymentType = "credit_card";
    if (tipoNormalizado.includes("debit") || tipoNormalizado.includes("debito") || tipoNormalizado.includes("débito")) {
      mpPaymentType = "debit_card";
    } else if (tipoNormalizado.includes("pix") || tipoNormalizado.includes("qr")) {
      mpPaymentType = "qr";
    }

    const paymentObj = {
      type: mpPaymentType,
    };

    // Parcelas só existem no crédito
    if (mpPaymentType === "credit_card") {
      paymentObj.installments = Number(installments) || 1;
      paymentObj.installments_cost = "seller";
    }

    const body = {
      amount: Math.round(numericAmount * 100),
      description,
      payment: paymentObj,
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
