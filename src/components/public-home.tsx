"use client";

import { ArrowRight, Camera, ImagePlus, MessageCircle, ScanSearch } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { demoCompany } from "@/lib/demo";

const hero = "https://images.unsplash.com/photo-1632823470251-e92f57f84620?auto=format&fit=crop&q=88&w=2000";
const examples = [
  { label: "Carro inteiro", icon: Camera },
  { label: "Área que precisa de atenção", icon: ScanSearch },
  { label: "Detalhe aproximado", icon: ImagePlus },
];

export function PublicHome() {
  const whatsapp = `https://wa.me/55${demoCompany.whatsapp.replace(/\D/g, "")}`;

  return (
    <div className="prime-page">
      <header className="prime-header">
        <Link href="/prime-auto" className="prime-header-brand"><StoreLogo /><strong>{demoCompany.name}</strong></Link>
        <a href={whatsapp} target="_blank" rel="noreferrer" aria-label="Falar com a Prime Auto no WhatsApp"><MessageCircle /><span>WhatsApp</span></a>
      </header>

      <main>
        <section className="prime-hero" style={{ backgroundImage: `url(${hero})` }}>
          <div className="prime-shade" aria-hidden="true" />
          <div className="prime-content">
            <div className="prime-intro">
              <StoreLogo large />
              <p className="prime-name">{demoCompany.name}</p>
              <span className="prime-location">Estética automotiva em Jaraguá do Sul</span>
              <h1>Envie fotos do seu carro para a Prime Auto</h1>
              <p className="prime-lead">Nossa equipe analisa as imagens e continua o atendimento com você pelo WhatsApp.</p>
            </div>

            <div className="prime-actions">
              <Link href="/prime-auto/avaliacao" className="prime-photo-action">
                <span className="prime-camera"><Camera /></span>
                <span><strong>Enviar fotos do meu carro</strong><small>Tire novas fotos ou escolha imagens da galeria</small></span>
                <ArrowRight />
              </Link>
              <a href={whatsapp} target="_blank" rel="noreferrer" className="prime-whatsapp"><MessageCircle />Falar com a Prime Auto no WhatsApp</a>
              <div className="prime-examples" aria-label="Fotos recomendadas">
                {examples.map(({ label, icon: Icon }, index) => <div key={label}><span><Icon /></span><small>{label}</small><b>0{index + 1}</b></div>)}
              </div>
            </div>
          </div>
        </section>

        <section className="prime-flow" aria-label="Como funciona"><span><b>01</b>Envie as fotos</span><i>→</i><span><b>02</b>Escolha o serviço</span><i>→</i><span><b>03</b>Receba o retorno pelo WhatsApp</span></section>
      </main>

      <footer className="prime-footer"><strong>{demoCompany.name}</strong><span>Jaraguá do Sul — SC</span><span className="prime-powered">Tecnologia <Brand href="/" /></span></footer>
    </div>
  );
}

function StoreLogo({ large = false }: { large?: boolean }) {
  return <span className={`prime-logo ${large ? "large" : ""}`} title="Prime Auto Estética" aria-label="Prime Auto Estética">PA</span>;
}
