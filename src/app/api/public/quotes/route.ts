import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { quoteSchema } from "@/lib/validation";

const attempts=new Map<string,{count:number;reset:number}>();
const allowed=new Set(["image/jpeg","image/png","image/webp"]);
const fail=(error:string,status:number)=>NextResponse.json({error},{status});

export async function POST(request:Request){
 try{
  const ip=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"local",now=Date.now(),current=attempts.get(ip);
  if(current&&current.reset>now&&current.count>=5)return fail("Muitas tentativas. Aguarde alguns minutos.",429);
  attempts.set(ip,{count:current&&current.reset>now?current.count+1:1,reset:now+10*60_000});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return fail("Supabase não configurado.",503);
  const form=await request.formData(),files=form.getAll("photos").filter((value):value is File=>value instanceof File);
  if(files.length<2||files.length>6||files.some(file=>!allowed.has(file.type)||file.size<1||file.size>8*1024*1024))return fail("Envie de 2 a 6 fotos válidas, com até 8 MB cada.",400);
  const parsed=quoteSchema.safeParse({companySlug:form.get("companySlug"),name:form.get("name"),whatsapp:form.get("whatsapp"),vehicleModel:form.get("vehicleModel"),vehicleYear:form.get("vehicleYear"),serviceId:form.get("serviceId"),description:form.get("description")||undefined,consent:form.get("consent")==="true"});
  if(!parsed.success)return fail(parsed.error.issues[0]?.message||"Revise os campos obrigatórios.",400);
  const input=parsed.data,db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:company}=await db.from("companies").select("id").eq("slug",input.companySlug).eq("status","active").maybeSingle();
  if(!company)return fail("Empresa indisponível.",404);
  const {data:service}=await db.from("services").select("id").eq("id",input.serviceId).eq("company_id",company.id).eq("active",true).maybeSingle();
  if(!service)return fail("Serviço indisponível.",400);
  const {data:customer,error:customerError}=await db.from("customers").upsert({company_id:company.id,name:input.name,whatsapp:input.whatsapp,vehicle_model:input.vehicleModel,vehicle_year:input.vehicleYear},{onConflict:"company_id,whatsapp"}).select("id").single();
  if(customerError)throw customerError;
  const clientKey=request.headers.get("x-idempotency-key");if(!clientKey||clientKey.length>100)return fail("Identificador de envio inválido.",400);
  const idempotency=createHash("sha256").update(`${company.id}:${input.whatsapp}:${clientKey}`).digest("hex");
  const {data:existing}=await db.from("quote_requests").select("id").eq("company_id",company.id).eq("idempotency_key",idempotency).maybeSingle();if(existing)return fail("Esta solicitação já foi enviada.",409);
  const {data:quote,error:quoteError}=await db.from("quote_requests").insert({company_id:company.id,customer_id:customer.id,service_id:service.id,description:input.description||null,idempotency_key:idempotency}).select("id,public_code").single();if(quoteError)throw quoteError;
  const uploaded:string[]=[];
  try{for(const [index,file] of files.entries()){const extension=file.type==="image/jpeg"?"jpg":file.type.split("/")[1],path=`companies/${company.id}/quotes/${quote.id}/${randomBytes(12).toString("hex")}.${extension}`;const {error:uploadError}=await db.storage.from("quote-photos").upload(path,await file.arrayBuffer(),{contentType:file.type,upsert:false});if(uploadError)throw uploadError;uploaded.push(path);const {error:photoError}=await db.from("quote_photos").insert({company_id:company.id,quote_request_id:quote.id,storage_path:path,original_filename:file.name.slice(0,180),mime_type:file.type,size_bytes:file.size,display_order:index});if(photoError)throw photoError}}
  catch(cause){if(uploaded.length)await db.storage.from("quote-photos").remove(uploaded);await db.from("quote_requests").delete().eq("id",quote.id);throw cause}
  await db.from("quote_events").insert({company_id:company.id,quote_request_id:quote.id,event_type:"created",new_status:"new",description:"Solicitação enviada pelo formulário público"});
  const token=randomBytes(32).toString("base64url");const {error:linkError}=await db.from("secure_quote_links").insert({company_id:company.id,quote_request_id:quote.id,token_hash:createHash("sha256").update(token).digest("hex"),expires_at:new Date(Date.now()+90*86400_000).toISOString()});if(linkError)throw linkError;
  return NextResponse.json({code:quote.public_code,trackingToken:token},{status:201});
 }catch(error){console.error("public_quote_failed",error instanceof Error?error.message:"unknown");return fail("Não foi possível enviar agora. Tente novamente.",500)}
}
