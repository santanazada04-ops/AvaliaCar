"use client";
/* eslint-disable @next/next/no-img-element */

import { DragEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, ImagePlus, MapPin, ShieldCheck, Trash2, Upload } from "lucide-react";
import { demoCompany, demoServices } from "@/lib/demo";

type Data = { name: string; whatsapp: string; vehicle: string; year: string; service: string; description: string; consent: boolean };
type FileIssue = { name: string; message: string };
const initial: Data = { name: "", whatsapp: "", vehicle: "", year: "", service: "", description: "", consent: false };

export function QuoteWizard({ companySlug }: { companySlug: string }) {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [fileIssues, setFileIssues] = useState<FileIssue[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ code: string; trackingToken: string } | null>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const idempotency = useRef(crypto.randomUUID());
  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);

  useEffect(() => () => previews.forEach(({ url }) => URL.revokeObjectURL(url)), [previews]);
  const update = (key: keyof Data, value: string | boolean) => setData((current) => ({ ...current, [key]: value }));
  const validate = () => {
    if (step === 1 && files.length < 2) return "Adicione pelo menos 2 fotos para a equipe avaliar.";
    if (step === 2 && !data.vehicle.trim()) return "Informe o modelo do veículo.";
    if (step === 2) { const year = Number(data.year); if (!/^\d{4}$/.test(data.year) || year < 1900 || year > new Date().getFullYear() + 1) return `Informe um ano entre 1900 e ${new Date().getFullYear() + 1}.`; }
    if (step === 3 && !data.service) return "Escolha um serviço.";
    if (step === 4 && (!data.name.trim() || data.whatsapp.replace(/\D/g, "").length < 10)) return "Informe seu nome e um WhatsApp válido.";
    if (step === 5 && !data.consent) return "Você precisa autorizar o uso dos dados para enviar.";
    return "";
  };
  const next = () => { const message = validate(); setError(message); if (!message) { setStep((current) => Math.min(5, current + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list);
    const issues: FileIssue[] = [];
    const valid = incoming.filter((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { issues.push({ name: file.name, message: "Formato inválido. Use JPEG, PNG ou WEBP." }); return false; }
      if (file.size > 8 * 1024 * 1024) { issues.push({ name: file.name, message: "Arquivo maior que 8 MB." }); return false; }
      if (file.size < 1) { issues.push({ name: file.name, message: "Arquivo vazio ou corrompido." }); return false; }
      return true;
    });
    setFileIssues(issues);
    setFiles((current) => {
      const unique = valid.filter((file) => !current.some((item) => item.name === file.name && item.size === file.size));
      if (current.length + unique.length > 6) setFileIssues((items) => [...items, { name: "Limite", message: "Você pode enviar no máximo 6 fotos." }]);
      return [...current, ...unique].slice(0, 6);
    });
    setError("");
  };
  const onDrop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); };

  async function submit(event: FormEvent) {
    event.preventDefault();
    const message = validate(); if (message) { setError(message); return; }
    setSending(true); setError("");
    const body = new FormData();
    Object.entries({ companySlug, name: data.name, whatsapp: data.whatsapp, vehicleModel: data.vehicle, vehicleYear: data.year, serviceId: data.service, description: data.description, consent: String(data.consent) }).forEach(([key, value]) => body.set(key, value));
    files.forEach((file) => body.append("photos", file));
    try {
      const response = await fetch("/api/public/quotes", { method: "POST", body, headers: { "x-idempotency-key": idempotency.current } });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Não foi possível enviar.");
      setResult(payload); setStep(6);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Não foi possível enviar agora."); }
    finally { setSending(false); }
  }

  if (step === 6 && result) return <div className="quote-shell"><QuoteHeader step={6} /><main className="quote-wrap"><section className="quote-card quote-success"><CheckCircle2 /><span>SOLICITAÇÃO RECEBIDA</span><h1>As fotos chegaram à Prime Auto.</h1><p>A equipe analisará seu pedido e continuará o atendimento pelo WhatsApp.</p><strong>Código: {result.code}</strong><Link href={`/acompanhar/${result.trackingToken}`} className="quote-primary">Acompanhar solicitação</Link></section></main></div>;

  return (
    <div className="quote-shell">
      <QuoteHeader step={step} />
      <main className="quote-wrap">
        <div className="quote-progress" aria-label={`Etapa ${step} de 5`}>{[1, 2, 3, 4, 5].map((number) => <span className={number <= step ? "active" : ""} key={number} />)}</div>
        <form className="quote-card" onSubmit={submit}>
          {step === 1 && <PhotoStep files={files} previews={previews} issues={fileIssues} dragging={dragging} setDragging={setDragging} addFiles={addFiles} onDrop={onDrop} cameraInput={cameraInput} galleryInput={galleryInput} remove={(index) => setFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))} />}
          {step === 2 && <><span className="quote-kicker">ETAPA 02 · VEÍCULO</span><h1>Conte qual é o seu carro</h1><p className="quote-lead">Essas informações ajudam a equipe a interpretar corretamente as fotos.</p><div className="field"><label htmlFor="vehicle">Modelo do carro</label><input id="vehicle" value={data.vehicle} onChange={(e) => update("vehicle", e.target.value)} placeholder="Ex.: Honda Civic" /></div><div className="field"><label htmlFor="year">Ano</label><input id="year" value={data.year} onChange={(e) => update("year", e.target.value.replace(/\D/g, ""))} inputMode="numeric" maxLength={4} placeholder="Ex.: 2020" /></div></>}
          {step === 3 && <><span className="quote-kicker">ETAPA 03 · SERVIÇO</span><h1>O que seu carro precisa?</h1><p className="quote-lead">Escolha o serviço mais próximo. A equipe confirma os detalhes durante a análise.</p><div className="field"><label htmlFor="service">Serviço desejado</label><select id="service" value={data.service} onChange={(e) => update("service", e.target.value)}><option value="">Selecione</option>{demoServices.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></div><div className="field"><label htmlFor="description">Observação (opcional)</label><textarea id="description" rows={4} value={data.description} maxLength={2000} onChange={(e) => update("description", e.target.value)} placeholder="Descreva a área ou o resultado desejado" /></div></>}
          {step === 4 && <><span className="quote-kicker">ETAPA 04 · CONTATO</span><h1>Como a Prime Auto fala com você?</h1><p className="quote-lead">O WhatsApp será usado somente para continuar esta solicitação.</p><div className="field"><label htmlFor="name">Nome completo</label><input id="name" value={data.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" placeholder="Como podemos chamar você?" /></div><div className="field"><label htmlFor="whatsapp">WhatsApp</label><input id="whatsapp" value={data.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="(47) 99999-0000" /></div></>}
          {step === 5 && <><span className="quote-kicker">ETAPA 05 · REVISÃO</span><h1>Revise antes de enviar</h1><div className="quote-review"><div><span>Fotos</span><strong>{files.length} imagens</strong></div><div><span>Veículo</span><strong>{data.vehicle} · {data.year}</strong></div><div><span>Serviço</span><strong>{demoServices.find((service) => service.id === data.service)?.name}</strong></div><div><span>Contato</span><strong>{data.name} · {data.whatsapp}</strong></div></div><label className="quote-consent"><input type="checkbox" checked={data.consent} onChange={(e) => update("consent", e.target.checked)} /><span>Autorizo o uso das informações e imagens somente para análise desta solicitação pela Prime Auto Estética.</span></label></>}
          {error && <p className="quote-error" role="alert">{error}</p>}
          {sending && <div className="quote-sending" role="status" aria-live="polite"><span />Enviando fotos e informações com segurança…</div>}
          <div className="quote-actions">{step > 1 ? <button type="button" disabled={sending} className="quote-back" onClick={() => { setError(""); setStep((current) => current - 1); }}><ArrowLeft />Voltar</button> : <Link href={`/${companySlug}`} className="quote-back"><ArrowLeft />Cancelar</Link>}<button type={step === 5 ? "submit" : "button"} disabled={sending} className="quote-primary" onClick={step === 5 ? undefined : next}>{sending ? "Enviando…" : step === 5 ? "Enviar para a Prime Auto" : step === 1 ? "Escolher o serviço" : "Continuar"}<ArrowRight /></button></div>
        </form>
      </main>
    </div>
  );
}

function QuoteHeader({ step }: { step: number }) { return <header className="quote-header"><Link href="/prime-auto" className="quote-company"><span>PA</span><div><strong>{demoCompany.name}</strong><small><MapPin />{demoCompany.city}</small></div></Link><div><small>{step <= 5 ? `Etapa ${step} de 5` : "Concluído"}</small><span><ShieldCheck />Ambiente seguro</span></div></header>; }

function PhotoStep({ files, previews, issues, dragging, setDragging, addFiles, onDrop, cameraInput, galleryInput, remove }: { files: File[]; previews: { file: File; url: string }[]; issues: FileIssue[]; dragging: boolean; setDragging: (value: boolean) => void; addFiles: (files: FileList | File[]) => void; onDrop: (event: DragEvent<HTMLDivElement>) => void; cameraInput: React.RefObject<HTMLInputElement | null>; galleryInput: React.RefObject<HTMLInputElement | null>; remove: (index: number) => void }) {
  return <><span className="quote-kicker">ETAPA 01 · FOTOS</span><h1>Vamos começar pelas fotos do seu carro</h1><p className="quote-lead">Tire novas fotos ou escolha imagens da galeria. Elas serão usadas pela equipe da Prime Auto Estética para entender melhor o serviço.</p><div className={`quote-drop ${dragging ? "dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}><Upload /><strong>Arraste suas fotos para cá</strong><small>JPEG, PNG ou WEBP · até 8 MB · de 2 a 6 fotos</small><div><button type="button" onClick={() => cameraInput.current?.click()}><Camera />Tirar foto agora</button><button type="button" onClick={() => galleryInput.current?.click()}><ImagePlus />Escolher da galeria</button></div><input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(event) => event.target.files && addFiles(event.target.files)} /><input ref={galleryInput} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => event.target.files && addFiles(event.target.files)} /></div><div className="quote-photo-guides">{[[Camera, "Carro inteiro"], [ImagePlus, "Área do serviço"], [CheckCircle2, "Detalhe aproximado"]].map(([Icon, label]) => { const I = Icon as typeof Camera; return <span key={String(label)}><I />{String(label)}</span>; })}</div>{previews.length > 0 && <><div className="quote-thumbs">{previews.map(({ file, url }, index) => <figure key={`${file.name}-${file.lastModified}`}><img src={url} alt={`Foto selecionada: ${file.name}`} /><button type="button" onClick={() => remove(index)} aria-label={`Remover ${file.name}`}><Trash2 /></button><figcaption>{index + 1}</figcaption></figure>)}</div><p className="quote-photo-status" role="status"><CheckCircle2 />{files.length >= 2 ? "Fotos adicionadas. Agora escolha o serviço." : "Adicione mais uma foto para continuar."}<b>{files.length}/6</b></p></>}{issues.length > 0 && <ul className="quote-file-errors" aria-label="Problemas com arquivos">{issues.map((issue, index) => <li key={`${issue.name}-${index}`}><strong>{issue.name}</strong> — {issue.message}</li>)}</ul>}</>;
}
