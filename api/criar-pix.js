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
    const bodyData = req.body || {};
    const rawAmount =
      bodyData.amount ?? bodyData.transaction_amount ?? bodyData.valor ?? bodyData.total;
    const numericAmount = Number(String(rawAmount ?? "").replace(",", "."));

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: "Valor do Pix inválido", received: rawAmount });
    }

    const rawEmail = String(
      bodyData.payerEmail ?? bodyData.email ?? bodyData.payer?.email ?? ""
    ).trim();
    const payerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
      ? rawEmail
      : "pagamento.pdv@gmail.com";

    const response = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Idempotency-Key": `pix-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      },
      body: JSON.stringify({
        transaction_amount: Number(numericAmount.toFixed(2)),
        description: String(bodyData.description || bodyData.descricao || "Venda PDV Pix"),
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
        cause: data.cause || [],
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
