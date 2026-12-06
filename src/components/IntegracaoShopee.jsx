import React, { useState, useEffect } from 'react';

export default function IntegracaoShopee() {
  const [partnerId, setPartnerId] = useState('');
  const [partnerKey, setPartnerKey] = useState('');
  const [pedidosCsv, setPedidosCsv] = useState('');
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    const idSalvo = localStorage.getItem('shopee_partner_id') || '';
    const keySalva = localStorage.getItem('shopee_partner_key') || '';
    setPartnerId(idSalvo);
    setPartnerKey(keySalva);
  }, []);

  function guardarCredenciais(evento) {
    evento.preventDefault();
    localStorage.setItem('shopee_partner_id', partnerId.trim());
    localStorage.setItem('shopee_partner_key', partnerKey.trim());
    setAviso('Credenciais salvas com sucesso neste navegador.');
  }

  function limparCredenciais() {
    localStorage.removeItem('shopee_partner_id');
    localStorage.removeItem('shopee_partner_key');
    setPartnerId('');
    setPartnerKey('');
    setAviso('Credenciais removidas deste navegador.');
  }

  function processarCsv() {
    const linhas = pedidosCsv
      .split('\n')
      .map((linha) => linha.trim())
      .filter(Boolean);
    setAviso(`Linhas detectadas na importação: ${linhas.length}.`);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-800">Integração Shopee</h3>
        <p className="text-xs text-slate-500">
          Configure os dados da API ou cole linhas de pedidos exportados da Shopee.
        </p>
      </div>

      <form onSubmit={guardarCredenciais} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input
          type="text"
          value={partnerId}
          onChange={(e) => setPartnerId(e.target.value)}
          placeholder="Partner ID"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="password"
          value={partnerKey}
          onChange={(e) => setPartnerKey(e.target.value)}
          placeholder="Partner Key"
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <div className="md:col-span-2 flex flex-wrap gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium"
          >
            Salvar credenciais
          </button>
          <button
            type="button"
            onClick={limparCredenciais}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 text-sm font-medium"
          >
            Limpar
          </button>
        </div>
      </form>

      <div className="space-y-2">
        <textarea
          rows={4}
          value={pedidosCsv}
          onChange={(e) => setPedidosCsv(e.target.value)}
          placeholder="Cole aqui as linhas de pedidos da Shopee..."
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={processarCsv}
          className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium"
        >
          Ler linhas
        </button>
      </div>

      {aviso && <p className="text-xs font-medium text-emerald-700">{aviso}</p>}
    </div>
  );
}
