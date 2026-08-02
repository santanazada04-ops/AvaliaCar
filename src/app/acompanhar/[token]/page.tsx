import { createHash } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { Brand } from "@/components/brand";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { notFound } from "next/navigation";
import { statusLabel } from "@/lib/demo";

type Tracking={quote_request_id:string;quote_requests:{public_code:string;status:string;final_price:number|null;customer_message:string|null;updated_at:string;companies:{name:string;whatsapp:string|null};customers:{vehicle_model:string;vehicle_year:number|null};services:{name:string}}};

export default async function Track({params}:{params:Promise<{token:string}>}){
 const {token}=await params;if(!/^[A-Za-z0-9_-]{40,60}$/.test(token))notFound();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;let tracking:Tracking|null=null;
 if(url&&key){const db=createClient(url,key,{auth:{persistSession:false}});const hash=createHash("sha256").update(token).digest("hex");const {data}=await db.from("secure_quote_links").select("quote_request_id,quote_requests(public_code,status,final_price,customer_message,updated_at,companies(name,whatsapp),customers(vehicle_model,vehicle_year),services(name))").eq("token_hash",hash).is("revoked_at",null).gt("expires_at",new Date().toISOString()).maybeSingle();tracking=data as unknown as Tracking|null;if(!tracking)notFound()}
 const quote=tracking?.quote_requests;const company=quote?.companies;const vehicle=quote?.customers;const service=quote?.services;const whatsapp=(company?.whatsapp||"47999990000").replace(/\D/g,"");
 return <main className="auth"><div className="auth-card"><Brand href="/prime-auto"/><div className="center"><CheckCircle2 size={52} color="#16a34a"/><h1>Solicitação {quote?.public_code||"AVC-DEMO"}</h1><span className="badge">{statusLabel[quote?.status||"reviewing"]}</span></div><div className="stack" style={{marginTop:24}}><div><small className="muted">Empresa</small><br/><strong>{company?.name||"Prime Auto Estética"}</strong></div><div><small className="muted">Veículo</small><br/><strong>{vehicle?`${vehicle.vehicle_model} ${vehicle.vehicle_year||""}`:"Honda Civic 2020"}</strong></div><div><small className="muted">Serviço</small><br/><strong>{service?.name||"Polimento técnico"}</strong></div>{quote?.final_price!=null&&<div><small className="muted">Valor final</small><br/><strong>{new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(quote.final_price)}</strong></div>}{quote?.customer_message&&<div><small className="muted">Mensagem da empresa</small><p>{quote.customer_message}</p></div>}<div><small className="muted">Última atualização</small><br/><strong>{quote?new Intl.DateTimeFormat("pt-BR",{dateStyle:"medium",timeStyle:"short"}).format(new Date(quote.updated_at)):"Hoje"}</strong></div></div><a className="btn btn-primary" style={{width:"100%",marginTop:24}} href={`https://wa.me/55${whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/>Falar no WhatsApp</a></div></main>
}
