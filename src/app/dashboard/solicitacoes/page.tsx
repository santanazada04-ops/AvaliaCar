import { ArrowRight, Camera } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type QuoteRow = {
  id: string;
  public_code: string;
  status: string;
  created_at: string;
  customers: { name: string; vehicle_model: string; vehicle_year: number } | null;
  services: { name: string } | null;
  quote_photos: { storage_path: string; display_order: number }[] | null;
};

const labels: Record<string, string> = { new: "Novo", reviewing: "Em análise", waiting_customer: "Aguardando cliente", quote_sent: "Orçamento enviado", approved: "Aprovado", scheduled: "Agendado", completed: "Concluído", lost: "Perdido" };

export default async function Quotes() {
  const supabase = await createClient();
  const { data, error } = supabase ? await supabase.from("quote_requests").select("id,public_code,status,created_at,customers(name,vehicle_model,vehicle_year),services(name),quote_photos(storage_path,display_order)").order("created_at", { ascending: false }).limit(100) : { data: null, error: new Error("Supabase não configurado") };
  const rows = (data ?? []) as unknown as QuoteRow[];
  const quotes = await Promise.all(rows.map(async (quote) => {
    const path = [...(quote.quote_photos ?? [])].sort((a, b) => a.display_order - b.display_order)[0]?.storage_path;
    const photo = path && supabase ? (await supabase.storage.from("quote-photos").createSignedUrl(path, 3600)).data?.signedUrl ?? "" : "";
    return { ...quote, photo };
  }));

  return <div className="page">
    <div className="page-header"><div><h1>Solicitações</h1><p className="muted">Pedidos reais enviados para a Prime Auto Estética.</p></div><span className="status status-new"><i />{quotes.length} solicitações</span></div>
    {error && <p className="error" role="alert">Não foi possível carregar as solicitações da empresa.</p>}
    {!error && quotes.length === 0 && <div className="card center"><Camera /><h2>Nenhuma solicitação recebida</h2><p className="muted">Os pedidos enviados pelo formulário aparecerão aqui.</p></div>}
    <div className="quote-list">{quotes.map((quote, index) => <article className="quote-row" key={quote.id}>
      <span className={`car-thumb car-thumb-${index + 1}`} style={quote.photo ? { backgroundImage: `url(${quote.photo})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{!quote.photo && <Camera />}</span>
      <span className="quote-person"><strong>{quote.customers?.name ?? "Cliente"}</strong><small>{quote.public_code}</small></span>
      <span className="quote-vehicle"><small>Veículo</small><strong>{quote.customers ? `${quote.customers.vehicle_model} · ${quote.customers.vehicle_year}` : "Não informado"}</strong></span>
      <span className="quote-service"><small>Serviço</small><strong>{quote.services?.name ?? "Não informado"}</strong></span>
      <span className={`status status-${quote.status}`}><i />{labels[quote.status] ?? quote.status}</span>
      <span className="quote-time">{new Date(quote.created_at).toLocaleString("pt-BR")}</span>
      <Link href="/dashboard" className="row-action" aria-label={`Abrir solicitação ${quote.public_code}`}><ArrowRight /></Link>
    </article>)}</div>
  </div>;
}
