export default async function handler(req, res) {
        const accessToken = (process.env.MP_ACCESS_TOKEN || "").trim().replace(/^["']|["']$/g, "");
        let deviceId = (process.env.MP_DEVICE_ID || "").trim().replace(/^["']|["']$/g, "");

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

  try {
            // Se o deviceId estiver vazio ou sem dois underlines (__), busca automaticamente a maquininha PDV na conta
          if (!deviceId || !deviceId.includes("__")) {
                      const listRes = await fetch("https://api.mercadopago.com/point/integration-api/devices", {
                                    headers: { "Authorization": `Bearer ${accessToken}` }
                      });
                      const listData = await listRes.json();
                      const pdvDevice = (listData.devices || []).find(d => d.operating_mode === "PDV") || (listData.devices || [])[0];
                      if (pdvDevice?.id) {
                                    deviceId = pdvDevice.id;
                      }
          }

          if (!deviceId) {
                      return res.status(500).json({ error: "Nenhuma maquininha encontrada na conta do Mercado Pago" });
          }

          const { amount, paymentType = "credit_card", installments = 1, description = "Venda PDV" } = req.body || {};
            const numericAmount = Number(amount);

          if (!numericAmount || numericAmount <= 0) {
                      return res.status(400
