import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Loader2 } from 'lucide-react';

export default function AssistenteIA() {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [historico, setHistorico] = useState([
    {
      remetente: 'ia',
      texto: 'Olá! Sou o assistente virtual da sua loja. Como posso ajudar hoje com pedidos, estoque ou organização?'
    }
  ]);

  const fimDoChatRef = useRef(null);

  useEffect(() => {
    fimDoChatRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [historico, aberto]);

  const enviarMensagem = async (e) => {
    e.preventDefault();
    if (!mensagem.trim() || carregando) return;

    const textoUsuario = mensagem;
    setMensagem('');
    setHistorico((prev) => [...prev, { remetente: 'usuario', texto: textoUsuario }]);
    setCarregando(true);

    try {
      const response = await fetch('/api/assistente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensagem: textoUsuario })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao comunicar com o assistente.');
      }

      setHistorico((prev) => [...prev, { remetente: 'ia', texto: data.resposta }]);
    } catch (erro) {
      setHistorico((prev) => [
        ...prev,
        { remetente: 'ia', texto: 'Desculpe, ocorreu um erro ao tentar responder. Verifique a conexão e tente novamente.' }
      ]);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans">
      {!aberto && (
        <button
          onClick={() => setAberto(true)}
          className="flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white px-4 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
          title="Abrir Assistente IA"
        >
          <Sparkles className="w-5 h-5" />
          <span className="font-medium text-sm">Assistente</span>
        </button>
      )}

      {aberto && (
        <div className="bg-white border border-pink-200 rounded-2xl shadow-2xl w-80 sm:w-96 flex flex-col overflow-hidden h-[450px]">
          <div className="bg-pink-600 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <h3 className="font-semibold text-sm">Assistente da Loja</h3>
            </div>
            <button
              onClick={() => setAberto(false)}
              className="text-pink-100 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-pink-50/30">
            {historico.map((item, index) => (
              <div
                key={index}
                className={`flex ${item.remetente === 'usuario' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-sm whitespace-pre-wrap ${
                    item.remetente === 'usuario'
                      ? 'bg-pink-600 text-white rounded-br-none'
                      : 'bg-white border border-pink-100 text-gray-800 rounded-bl-none shadow-sm'
                  }`}
                >
                  {item.texto}
                </div>
              </div>
            ))}
            {carregando && (
              <div className="flex justify-start">
                <div className="bg-white border border-pink-100 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2 text-gray-500 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-pink-600" />
                  <span>Pensando...</span>
                </div>
              </div>
            )}
            <div ref={fimDoChatRef} />
          </div>

          <form onSubmit={enviarMensagem} className="p-3 bg-white border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              placeholder="Pergunte sobre vendas, estoque..."
              className="flex-1 text-sm border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              disabled={carregando || !mensagem.trim()}
              className="bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white p-2 rounded-full transition-colors flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
