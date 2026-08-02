import { notFound } from "next/navigation";
import { PublicHome } from "@/components/public-home";
export default async function CompanyPage({params}:{params:Promise<{companySlug:string}>}){const {companySlug}=await params;if(companySlug!=="prime-auto")notFound();return <PublicHome/>}
