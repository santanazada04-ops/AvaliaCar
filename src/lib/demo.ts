export const demoCompany = {
  id: "00000000-0000-0000-0000-000000000001",
  name: "Prime Auto Estética",
  slug: "prime-auto",
  city: "Jaraguá do Sul – SC",
  whatsapp: "(47) 99999-0000",
  primaryColor: "#16A34A",
  status: "active",
};

export const demoServices = [
  ["Lavagem detalhada", 120, 200], ["Higienização interna", 180, 350],
  ["Polimento técnico", 300, 600], ["Vitrificação", 600, 1200],
  ["Revitalização de faróis", 100, 220], ["Remoção de riscos leves", 150, 400],
  ["Pintura de para-choque", 350, 700], ["Martelinho de ouro", 200, 800],
].map(([name, min, max], index) => ({ id: `10000000-0000-0000-0000-${String(index + 1).padStart(12,"0")}`, name: String(name), priceMin: Number(min), priceMax: Number(max), active: true }));

export const demoQuotes = [
  { id: "1", code: "AVC-8F2K9Q", customer: "Mariana Silva", vehicle: "Honda Civic 2020", service: "Polimento técnico", status: "new", date: "Hoje, 09:42" },
  { id: "2", code: "AVC-4P7M2X", customer: "Carlos Souza", vehicle: "VW T-Cross 2022", service: "Martelinho de ouro", status: "reviewing", date: "Ontem, 16:18" },
  { id: "3", code: "AVC-9N3R5L", customer: "Ana Costa", vehicle: "Chevrolet Onix 2021", service: "Higienização interna", status: "quote_sent", date: "28 jul, 14:05" },
];

export const statusLabel: Record<string, string> = {
  new: "Novo", reviewing: "Em análise", waiting_customer: "Aguardando cliente",
  quote_sent: "Orçamento enviado", approved: "Aprovado", scheduled: "Agendado",
  completed: "Concluído", lost: "Perdido",
};
