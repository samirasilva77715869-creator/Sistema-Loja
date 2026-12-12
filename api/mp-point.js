export default async function handler(req, res) {
  if (req.method !== "POST") {
      return res.status(405).json({ error: "Método não permitido" });
        }

          const accessToken = process.env.MP_ACCESS_TOKEN;
            const deviceId = process.env.MP_DEVICE_ID;

              if (!accessToken || !deviceId) {
                  return res.status(500).json({
                        error: "Faltam MP_ACCESS_TOKEN ou MP_DEVICE_ID nas variáveis da Vercel"
                            });
                              }

                                try {
                                    const { amount, paymentType = "credit_card", installments = 1, description = "Venda PDV" } = req.body || {};
                                        const numericAmount = Number(amount);

                                            if (!numericAmount || numericAmount <= 0) {
                                                  return res.status(400).json({ error: "Valor da venda inválido" });
                                                      }

                                                          const body = {
                                                                amount: Math.round(numericAmount * 100),
                                                                      description,
                                                                            payment: {
                                                                                    type: paymentType,
                                                                                            installments: paymentType === "credit_card" ? Number(installments) || 1 : 1,
                                                                                                    installments_cost: "seller"
                                                                                                          },
                                                                                                                additional_info: {
                                                                                                                        external_reference: `pdv-${Date.now()}`,
                                                                                                                                print_on_terminal: true
                                                                                                                                      }
                                                                                                                                          };
                                                                                                                                          
                                                                                                                                              const response = await fetch(
                                                                                                                                                    `https://api.mercadopago.com/point/integration-devices/${deviceId}/payment-intents`,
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
                                                                                                                                                                                                                                      return res.status(response.status).json({
                                                                                                                                                                                                                                              error: "Erro ao enviar cobrança para a maquininha",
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
                                                                                                                                                                                                                                                                                                                        
