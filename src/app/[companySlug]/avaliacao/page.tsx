import { notFound } from "next/navigation";
import { QuoteWizard } from "@/components/quote-wizard";
export default async function QuotePage({params}:{params:Promise<{companySlug:string}>}){const {companySlug}=await params;if(companySlug!=="prime-auto")notFound();return <QuoteWizard companySlug={companySlug}/>}
