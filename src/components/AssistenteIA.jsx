import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2 } from 'lucide-react';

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

