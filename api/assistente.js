export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { mensagem, contextoLoja } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Chave GEMINI_API_KEY não configurada na Vercel.' });
  }

  const instrucaoSistema = `
    Você é o assistente virtual inteligente de gestão de uma loja de roupas femininas.
    Ajude a dona da loja com:
    1. Organização e análise de pedidos (presenciais e online).
    2. Contabilidade simples da loja (separando gastos pessoais dos da loja, controle de vendas, compras de mercadoria, despesas da loja).
    3. Resolução de problemas operacionais e dicas de estoque.
    Responda sempre em português, de forma clara, prática e direta.
  `;

  try {
    const response = await fetch(
      \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${apiKey}\`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: instrucaoSistema }]
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: mensagem }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || 'Erro ao consultar a IA' });
    }

    const resposta = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Não consegui gerar uma resposta.';
    return res.status(200).json({ resposta });
  } catch (error) {
    return res.status(500).json({ error: 'Erro interno na comunicação com a IA.' });
  }
}
