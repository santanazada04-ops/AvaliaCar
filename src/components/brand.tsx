import Link from "next/link";

export function BrandMark({compact=false}:{compact?:boolean}){
  return <span className={`brand-mark ${compact?"brand-mark-compact":""}`} aria-hidden="true"><svg viewBox="0 0 42 32" fill="none"><path d="M5 20.5 9.2 10h21.4l5.4 10.5"/><path d="M3.5 20.5h34v6H35m-28 0H3.5v-6m7 6h17"/><circle cx="10" cy="26.5" r="2.8"/><circle cx="31" cy="26.5" r="2.8"/><path className="brand-check" d="m23 14.5 3 3 6-7"/></svg></span>
}

export function Brand({href="/",compact=false}:{href?:string;compact?:boolean}){
  return <Link href={href} className={`brand ${compact?"brand-compact":""}`} aria-label="AvaliaCAR"><BrandMark compact={compact}/>{!compact&&<span>Avalia<strong>CAR</strong></span>}</Link>;
}
