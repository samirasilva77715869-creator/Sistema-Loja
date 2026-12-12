export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const accessToken = (process.env.MP_ACCESS_TOKEN || "")
    .trim()
    .replace(/^["']|["']$/g, "");

  if (!accessToken) {
    return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  try {
    const {
      amount,
      description = "Venda PDV Pix",
      payerEmail = "cliente@loja.com",
    } = req.body || {};

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor do Pix inválido" });
    }

    const response = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": `pix-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      },
      body: JSON.stringify({
        transaction_amount: Number(numericAmount.toFixed(2)),
        description,
        payment_method_id: "pix",
        payer: {
          email: payerEmail,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Mercado Pago recusou Pix: ${data.message || JSON.stringify(data)}`,
        details: data,
      });
    }

    const txData = data.point_of_interaction?.transaction_data || {};

    return res.status(200).json({
      ok: true,
      id: data.id,
      status: data.status,
      qr_code: txData.qr_code || "",
      qr_code_base64: txData.qr_code_base64 || "",
      ticket_url: txData.ticket_url || "",
      data,
    });
  } catch (err) {
    return res.status(500).json({
      error: "Falha interna ao gerar Pix",
      details: err.message,
    });
  }
}
