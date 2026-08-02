"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  Clock3,
  Image as ImageIcon,
  Images,
  Inbox,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const heroCar = "https://images.unsplash.com/photo-1708805282706-f44730b7e527?auto=format&fit=crop&q=90&w=2000";

const jobs = [
  {
    name: "Carlos Eduardo",
    car: "Honda Civic · 2020",
    service: "Polimento técnico",
    status: "Em análise",
    priority: "Alta",
    note: "Riscos superficiais e perda de brilho na pintura.",
    value: "R$ 480",
    action: "Continuar análise",
    timeline: 2,
    photo: heroCar,
  },
  {
    name: "Mariana Souza",
    car: "Jeep Compass · 2021",
    service: "Correção de pintura",
    status: "Novo",
    priority: "Média",
    note: "Marcas no capô e manchas nas laterais.",
    value: "A definir",
    action: "Iniciar análise",
    timeline: 1,
    photo: "https://images.unsplash.com/photo-1632823470251-e92f57f84620?auto=format&fit=crop&q=88&w=900",
  },
  {
    name: "Felipe Araújo",
    car: "BMW 320i · 2019",
    service: "Proteção cerâmica",
    status: "Orçamento pronto",
    priority: "Normal",
    note: "Proteção da pintura e recuperação do brilho.",
    value: "R$ 800",
    action: "Revisar orçamento",
    timeline: 3,
    photo: "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?auto=format&fit=crop&q=88&w=900",
  },
];

const bandItems = [
  { label: "Pedidos centralizados", icon: Inbox },
  { label: "Fotos organizadas", icon: Images },
  { label: "Status em tempo real", icon: Activity },
  { label: "Resposta pelo WhatsApp", icon: MessageCircle },
];

export function HomeExperience() {
  const [selected, setSelected] = useState(0);
  const [interacted, setInteracted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [playHeroVideo, setPlayHeroVideo] = useState(false);
  const current = jobs[selected];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slowConnection = connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType ?? "");
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    setPlayHeroVideo(!reduceMotion && !slowConnection && !mobile);
  }, []);

  useEffect(() => {
    if (interacted || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSelected((value) => (value + 1) % jobs.length), 4600);
    return () => window.clearInterval(timer);
  }, [interacted]);

  const chooseJob = (index: number) => {
    setSelected(index);
    setInteracted(true);
  };

  return (
    <div className="corp-home">
      <header className={scrolled ? "scrolled" : ""}>
        <HomeBrand />
        <nav aria-label="Navegação principal">
          <a href="#produto">Produto</a>
          <a href="#beneficios">Benefícios</a>
          <a href="#contato">Contato</a>
        </nav>
        <div>
          <Link href="/login">Entrar</Link>
          <a href="mailto:contato@avaliacar.com.br" className="corp-btn compact">Solicitar acesso</a>
        </div>
      </header>

      <main>
        <section className="corp-hero">
          <div className="corp-hero-media" aria-hidden="true">
            {playHeroVideo && <video autoPlay muted loop playsInline preload="metadata" poster="/videos/car-detailing-poster.jpg"><source src="/videos/car-detailing.mp4" type="video/mp4" /></video>}
          </div>
          <div className="corp-hero-overlay" aria-hidden="true" />
          <div className="corp-copy">
            <span className="corp-overline"><i />Software para empresas automotivas</span>
            <h1>
              <span>Receba pedidos com fotos.</span>
              <span>Organize tudo.</span>
              <span className="green">Responda mais rápido.</span>
            </h1>
            <p>O AvaliaCAR reúne fotos, dados do veículo e serviço solicitado em um único pedido. Sua equipe ganha contexto, responde com mais rapidez e trabalha com muito mais organização.</p>
            <div className="corp-actions">
              <a href="#produto" className="corp-btn">Ver o produto <ArrowRight /></a>
              <a href="mailto:contato@avaliacar.com.br" className="corp-btn outline">Solicitar acesso</a>
            </div>
            <footer>
              <span><Check />Link próprio da empresa</span>
              <span><Check />Pedidos com fotos organizadas</span>
              <span><Check />Continuidade pelo WhatsApp</span>
            </footer>
          </div>

          <div className="corp-demo-wrap">
            <span className="corp-demo-hint"><i /> Clique em uma solicitação para testar</span>
            <LiveProduct selected={selected} setSelected={chooseJob} current={current} />
          </div>
        </section>

        <section className="corp-band" aria-label="Benefícios principais">
          {bandItems.map(({ label, icon: Icon }) => <span key={label}><Icon />{label}</span>)}
        </section>

        <section className="corp-proof" id="beneficios">
          <div><span>01</span><Clock3 /><h2>Responda antes.</h2><p>O pedido chega com contexto suficiente para sua equipe começar a análise.</p></div>
          <div><span>02</span><ImageIcon /><h2>Encontre tudo.</h2><p>Fotos, veículo, serviço, preço e histórico permanecem no mesmo atendimento.</p></div>
          <div><span>03</span><ShieldCheck /><h2>Trabalhe melhor.</h2><p>Uma fila clara mostra prioridades e a próxima ação de cada cliente.</p></div>
        </section>

        <section className="corp-stage" id="produto">
          <div className="corp-stage-copy">
            <span>DEMONSTRAÇÃO INTERATIVA</span>
            <h2>Não imagine o sistema.<br />Use agora.</h2>
            <p>Clique nos pedidos. Veja o painel atualizar cliente, serviço, observação, status e ação.</p>
            <Link href="/dashboard">Abrir dashboard completo <ArrowRight /></Link>
          </div>
          <div className="corp-demo-wrap stage-demo">
            <span className="corp-demo-hint"><i /> Clique em uma solicitação para testar</span>
            <LiveProduct selected={selected} setSelected={chooseJob} current={current} large />
          </div>
        </section>

        <section className="corp-final" id="contato">
          <div><HomeBrand dark /><h2>Profissionalize a entrada dos seus orçamentos.</h2></div>
          <div><p>Uma operação mais organizada começa antes da primeira mensagem.</p><a href="mailto:contato@avaliacar.com.br" className="corp-btn">Solicitar acesso <ArrowRight /></a></div>
        </section>
      </main>

      <footer className="corp-footer"><span>© 2026 AvaliaCAR</span><span>Software para negócios automotivos</span><Link href="/login">Acessar plataforma</Link></footer>
    </div>
  );
}

function HomeBrand({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className={`corp-brand ${dark ? "dark" : ""} ${compact ? "compact" : ""}`} aria-label="AvaliaCAR — início">
      <span className="corp-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 40" fill="none">
          <path d="M7 23.5 11.5 13h25L41 23.5" />
          <path d="M5 23.5h38v9H39M9 32.5H5v-9m10 9h18" />
          <path className="check" d="m26 20 4 4 9-11" />
          <circle cx="13" cy="32.5" r="2.5" /><circle cx="35" cy="32.5" r="2.5" />
        </svg>
      </span>
      {!compact && <span>Avalia<strong>CAR</strong></span>}
    </Link>
  );
}

function LiveProduct({ selected, setSelected, current, large = false }: { selected: number; setSelected: (index: number) => void; current: typeof jobs[number]; large?: boolean }) {
  return (
    <div className={`corp-product ${large ? "large" : ""}`}>
      <header><div><HomeBrand compact /><strong>Central operacional</strong></div><span className="live"><i />DEMONSTRAÇÃO</span></header>
      <main>
        <aside className="corp-product-nav"><span className="active">Visão geral</span><span>Solicitações</span><span>Clientes</span><span>Serviços</span></aside>
        <section className="corp-list">
          <header><div><small>FILA DE TRABALHO</small><strong>Precisa da sua atenção</strong></div><b>3 pedidos</b></header>
          {jobs.map((job, index) => (
            <button className={selected === index ? "active" : ""} onClick={() => setSelected(index)} key={job.name} aria-pressed={selected === index}>
              <span className="corp-thumb" style={{ backgroundImage: `url(${job.photo})` }} />
              <span><strong>{job.name}</strong><small>{job.car}</small></span>
              <span className="service"><strong>{job.service}</strong><small>{job.status}</small></span>
              <b className={`p${index}`}>{job.priority}</b><ChevronRight />
            </button>
          ))}
        </section>
        <aside className="corp-detail" key={current.name}>
          <header><span>SOLICITAÇÃO SELECIONADA</span><b>{current.status}</b></header>
          <div className="corp-photo" style={{ backgroundImage: `url(${current.photo})` }}><span><Camera />4 FOTOS</span></div>
          <div className="corp-photo-thumbs" aria-hidden="true"><i style={{ backgroundImage: `url(${current.photo})` }} /><i style={{ backgroundImage: `url(${current.photo})` }} /><i style={{ backgroundImage: `url(${current.photo})` }} /></div>
          <h3>{current.name}</h3><p>{current.car}</p>
          <section><span><small>SERVIÇO</small><strong>{current.service}</strong></span><b>{current.value}</b></section>
          <blockquote>{current.note}</blockquote>
          <div className="corp-progress" aria-label={`Etapa ${current.timeline} de 4`}>{[1, 2, 3, 4].map((step) => <i className={step <= current.timeline ? "done" : ""} key={step} />)}</div>
          <button>{current.action}<ArrowRight /></button><a><MessageCircle />Falar com o cliente</a>
        </aside>
      </main>
    </div>
  );
}
