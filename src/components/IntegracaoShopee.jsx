
import React, { useState } from 'react';

export default function IntegracaoShopee() {
  const [partnerId, setPartnerId] = useState('');
  const [partnerKey, setPartnerKey] = useState('');
  const [pedidosCsv, setPedidosCsv] = useState('');
  const [aviso, setAviso] = useState('');

  function guardarCredenciais(evento) {
    evento.preventDefault();
    setAviso('Credenciais guardadas localmente nesta sessão para teste.');
  }

  function processarCsv() {
    const linhas = pedidosCsv
      .split('\n')
      .map((linha) => linha.trim())
      .filter(Boolean);
    setAviso(`Linhas detetadas na importação: ${linhas.length}.`);
  }

  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Integração Shopee</h3>
        <p className="text-xs text-slate-500">
          Configure os dados da API ou cole linhas de pedidos exportados da Shopee.
        </p>
      </div>

      <form onSubmit={guardarCredenciais} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Partner ID
          </label>
          <input
            type="text"
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            placeholder="Ex: 2001234"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Partner Key
          </label>
          <input
            type="password"
            value={partnerKey}
            onChange={(e) => setPartnerKey(e.target.value)}
            placeholder="Chave secreta da Shopee Open Platform"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
        >
          Guardar dados da Shopee
        </button>
      </form>

      <div className="space-y-2 pt-2 border-t border-slate-100">
        <label className="block text-xs font-semibold text-slate-600">
          Colar pedidos (CSV / texto)
        </label>
        <textarea
          rows={4}
          value={pedidosCsv}
          onChange={(e) => setPedidosCsv(e.target.value)}
          placeholder="Cole aqui os pedidos exportados da Shopee..."
          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
        />
        <button
          type="button"
          onClick={processarCsv}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold"
        >
          Ler pedidos colados
        </button>
      </div>

      {aviso && (
        <p className="text-xs font-semibold text-emerald-700">{aviso}</p>
      )}
    </div>
  );
}
