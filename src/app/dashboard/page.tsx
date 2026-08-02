import { DashboardLive, type LiveRequest } from "@/components/dashboard-live";
import { createClient } from "@/lib/supabase/server";

type QuoteRow = {
  id: string;
  public_code: string;
  status: string;
  description: string | null;
  created_at: string;
  final_price: number | null;
  customers: { name: string; whatsapp: string; vehicle_model: string; vehicle_year: number } | null;
  services: { name: string } | null;
  quote_photos: { storage_path: string; display_order: number }[] | null;
};

export default async function Dashboard() {
  const supabase = await createClient();
  if (!supabase) return <DashboardLive requests={[]} error="Supabase não configurado." />;

  const { data, error } = await supabase
    .from("quote_requests")
    .select("id,public_code,status,description,created_at,final_price,customers(name,whatsapp,vehicle_model,vehicle_year),services(name),quote_photos(storage_path,display_order)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return <DashboardLive requests={[]} error="Não foi possível carregar as solicitações da empresa." />;

  const requests: LiveRequest[] = await Promise.all(((data ?? []) as unknown as QuoteRow[]).map(async (quote) => {
    const photos = (quote.quote_photos ?? []).sort((a, b) => a.display_order - b.display_order);
    const signedPhotos = await Promise.all(photos.map(async ({ storage_path }) => {
      const { data: signed } = await supabase.storage.from("quote-photos").createSignedUrl(storage_path, 3600);
      return signed?.signedUrl ?? "";
    }));
    return {
      id: quote.id,
      code: quote.public_code,
      status: quote.status,
      description: quote.description || "Sem observações adicionais.",
      createdAt: quote.created_at,
      finalPrice: quote.final_price,
      customer: quote.customers?.name ?? "Cliente",
      whatsapp: quote.customers?.whatsapp ?? "",
      vehicle: quote.customers ? `${quote.customers.vehicle_model} · ${quote.customers.vehicle_year}` : "Veículo não informado",
      service: quote.services?.name ?? "Serviço não informado",
      photos: signedPhotos.filter(Boolean),
    };
  }));

  return <DashboardLive requests={requests} />;
}
