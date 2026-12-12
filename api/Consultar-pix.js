export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const accessToken = (process.env.MP_ACCESS_TOKEN || "")
    .trim()
    .replace(/^["']|["']$/g, "");

  if (!accessToken) {
    return res.status(500).json({ error: "Falta MP_ACCESS_TOKEN na Vercel" });
  }

  const paymentId = String(req.query?.id || "").trim();

  if (!paymentId) {
    return res.status(400).json({ error: "Falta o parâmetro id do pagamento" });
  }

  try {
    const response = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Erro ao consultar pagamento: ${data.message || JSON.stringify(data)}`,
        details: data,
      });
    }

    return res.status(200).json({
      ok: true,
      id: data.id,
      status: data.status,
      status_detail: data.status_detail,
      paid: data.status === "approved",
    });
  } catch (err) {
    return res.status(500).json({
      error: "Falha interna ao consultar status do Pix",
      details: err.message,
    });
  }
}
