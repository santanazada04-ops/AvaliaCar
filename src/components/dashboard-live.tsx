"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Camera, MessageCircle, Search } from "lucide-react";

export type LiveRequest = { id: string; code: string; status: string; description: string; createdAt: string; finalPrice: number | null; customer: string; whatsapp: string; vehicle: string; service: string; photos: string[] };

const statusLabels: Record<string, string> = { new: "Novo", reviewing: "Em análise", waiting_customer: "Aguardando cliente", quote_sent: "Orçamento enviado", approved: "Aprovado", scheduled: "Agendado", completed: "Concluído", lost: "Perdido" };

export function DashboardLive({ requests, error = "" }: { requests: LiveRequest[]; error?: string }) {
  const [selectedId, setSelectedId] = useState(requests[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const selected = requests.find((item) => item.id === selectedId) ?? requests[0];
  const visible = useMemo(() => requests.filter((item) => `${item.customer} ${item.vehicle} ${item.service} ${item.code}`.toLowerCase().includes(query.toLowerCase())), [requests, query]);
  const today = requests.filter((item) => new Date(item.createdAt).toDateString() === new Date().toDateString()).length;

  return <div className="live-dashboard">
    <section className="live-board">
      <header className="live-ops"><div><span>OPERAÇÃO DA PRIME AUTO</span><strong>{requests.length} solicitações reais</strong></div><label><Search /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente, veículo ou serviço" /></label><div><small>Recebidas hoje</small><b>{today}</b></div></header>
      <div className="live-heading"><div><h1>Solicitações da empresa</h1><p>Pedidos enviados pelo formulário público da Prime Auto.</p></div><span>{visible.length} na fila</span></div>
      {error && <p className="live-error" role="alert">{error}</p>}
      {!error && visible.length === 0 && <div className="live-empty"><Camera /><strong>Nenhuma solicitação encontrada</strong><p>Novos pedidos enviados pela página da loja aparecerão aqui.</p></div>}
      <div className="live-list">{visible.map((item) => <button key={item.id} onClick={() => setSelectedId(item.id)} className={selected?.id === item.id ? "active" : ""}><span className="live-thumb" style={item.photos[0] ? { backgroundImage: `url(${item.photos[0]})` } : undefined}>{!item.photos[0] && <Camera />}</span><span><strong>{item.customer}</strong><small>{item.vehicle}</small></span><span><strong>{item.service}</strong><small>{item.code}</small></span><span className={`live-status status-${item.status}`}>{statusLabels[item.status] ?? item.status}</span><time>{relativeTime(item.createdAt)}</time><ArrowRight /></button>)}</div>
    </section>
    <aside className="live-detail">
      {!selected ? <div className="live-empty"><Camera /><strong>Selecione uma solicitação</strong></div> : <>
        <header><span>SOLICITAÇÃO SELECIONADA</span><b>{statusLabels[selected.status] ?? selected.status}</b></header>
        <div className="live-gallery"><div style={selected.photos[0] ? { backgroundImage: `url(${selected.photos[0]})` } : undefined}>{!selected.photos[0] && <Camera />}</div><section>{selected.photos.slice(0, 4).map((url, index) => <span key={url} style={{ backgroundImage: `url(${url})` }} aria-label={`Foto ${index + 1}`} />)}</section></div>
        <h2>{selected.customer}</h2><p>{selected.vehicle}</p>
        <section className="live-detail-section"><small>SERVIÇO SOLICITADO</small><strong>{selected.service}</strong>{selected.finalPrice !== null && <b>R$ {selected.finalPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</b>}</section>
        <section className="live-detail-section"><small>OBSERVAÇÃO DO CLIENTE</small><p>{selected.description}</p></section>
        {selected.whatsapp && <a href={`https://wa.me/55${selected.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle />Falar com o cliente no WhatsApp</a>}
        <footer>Recebido {new Date(selected.createdAt).toLocaleString("pt-BR")}</footer>
      </>}
    </aside>
  </div>;
}

function relativeTime(value: string) { const minutes = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 60000)); if (minutes < 1) return "agora"; if (minutes < 60) return `há ${minutes} min`; const hours = Math.floor(minutes / 60); if (hours < 24) return `há ${hours} h`; return new Date(value).toLocaleDateString("pt-BR"); }
