import { createFileRoute, Link, notFound, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getPublicGame } from '@/lib/flashtopup-catalog.functions';
import { checkStorefrontPlayer, createStorefrontOrder } from '@/lib/storefront.functions';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { ChevronLeft, ShieldCheck } from 'lucide-react';
const gameQuery = (slug:string) => queryOptions({queryKey:['public-game',slug],queryFn:()=>getPublicGame({data:{slug}}),staleTime:60000});
export const Route = createFileRoute('/games/$slug')({
  loader:async({context,params})=>{const data=await context.queryClient.ensureQueryData(gameQuery(params.slug));if(!data)throw notFound();return data;},
  head:({loaderData})=>{const name=loaderData?.game.name??'Unavailable product';const title=`${name} Packages | Fatui Market`;const description=`Browse ${name} packages with approved INR prices at Fatui Market.`;const image=loaderData?.game.icon_url;return {meta:[{title},{name:'description',content:description},{property:'og:title',content:title},{property:'og:description',content:description},{property:'og:type',content:'product'},{name:'twitter:card',content:'summary_large_image'},...(image?.startsWith('https://')?[{property:'og:image',content:image},{name:'twitter:image',content:image}]:[])]};},
  notFoundComponent:()=> <main className="mx-auto max-w-5xl px-4 py-16"><h1>Product unavailable</h1><Link to="/games">Browse games</Link></main>,
  component:GamePage,
});
function GamePage(){
  const {slug}=Route.useParams();const {data}=useSuspenseQuery(gameQuery(slug));
  const [selected,setSelected]=useState<string|null>(null);const [inputs,setInputs]=useState<Record<string,string>>({});
  const [email,setEmail]=useState('');const [quantity,setQuantity]=useState(1);const [signedIn,setSignedIn]=useState(false);
  const [busy,setBusy]=useState(false);const [message,setMessage]=useState<string|null>(null);const [nickname,setNickname]=useState<string|null>(null);const [verified,setVerified]=useState(false);
  const key=useRef<string|null>(null);const navigate=useNavigate();const check=useServerFn(checkStorefrontPlayer);const create=useServerFn(createStorefrontOrder);
  useEffect(()=>{supabase.auth.getUser().then(({data})=>{setSignedIn(Boolean(data.user));setEmail(data.user?.email??'');});},[]);
  if(!data)return null;const {game,packages}=data;const active=packages.find(p=>p.id===selected);
  const reset=()=>{setVerified(false);setNickname(null);setMessage(null);key.current=null;};
  async function verify(){if(!active)return;setBusy(true);setMessage(null);try{const r=await check({data:{serviceId:active.id,inputs}});setVerified(r.verified);setNickname(r.nickname);setMessage(r.message);}catch(e){setMessage(e instanceof Error?e.message:'Verification unavailable');}finally{setBusy(false);}}
  async function checkout(){if(!active)return;setBusy(true);setMessage(null);try{if(!key.current)key.current=crypto.randomUUID();const r=await create({data:{serviceId:active.id,inputs,email,quantity,key:key.current}});await navigate({to:'/orders/$code',params:{code:r.code}});}catch(e){setMessage(e instanceof Error?e.message:'Checkout unavailable');}finally{setBusy(false);}}
  return <main className="mx-auto max-w-5xl px-4 py-10">
    <Link to="/games" className="inline-flex items-center gap-1 text-sm text-muted-foreground"><ChevronLeft/> All games</Link>
    <header className="mt-5 flex items-center gap-4">{game.icon_url&&<img src={game.icon_url} alt={game.name} className="h-20 w-20 rounded-md object-cover"/>}<div><h1 className="text-2xl font-bold">{game.name}</h1><p className="text-sm text-muted-foreground">{game.region} · {packages.length} packages</p></div></header>
    <h2 className="mb-4 mt-8 font-semibold">Choose a package</h2>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{packages.map(p=><Button key={p.id} variant="outline" disabled={!p.available} onClick={()=>{reset();setSelected(p.id);setInputs({});setQuantity(p.min_quantity);}} className={`h-auto min-h-24 flex-col items-start whitespace-normal p-4 text-left ${selected===p.id?'border-primary':''}`}><span className="font-semibold">{p.service_name}</span><span>{p.price!=null&&p.approved?`₹${Number(p.price).toFixed(2)}`:'Awaiting price approval'}</span>{!p.available&&p.approved&&<span className="text-muted-foreground">Unavailable</span>}</Button>)}</div>
    {active&&<section className="mt-8 border-t border-border pt-6"><h2 className="text-xl font-semibold">{active.service_name}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{active.definition.fields.map(f=><label key={f.name} className="min-w-0 text-sm font-medium">{f.label}{f.required?' *':''}{f.choices.length?<select aria-label={f.label} value={inputs[f.name]??''} onChange={e=>{reset();setInputs({...inputs,[f.name]:e.target.value});}} className="mt-2 w-full rounded-md border border-input bg-background p-3"><option value="">Select {f.label}</option>{f.choices.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:<input aria-label={f.label} required={f.required} maxLength={100} placeholder={f.placeholder??undefined} value={inputs[f.name]??''} onChange={e=>{reset();setInputs({...inputs,[f.name]:e.target.value});}} className="mt-2 w-full rounded-md border border-input bg-background p-3"/>}</label>)}
      <label className="text-sm font-medium">Email<input aria-label="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-background p-3"/></label>
      {active.max_quantity>active.min_quantity&&<label className="text-sm font-medium">Quantity<input aria-label="Quantity" type="number" min={active.min_quantity} max={Math.min(active.max_quantity,100)} value={quantity} onChange={e=>{key.current=null;setQuantity(Number(e.target.value));}} className="mt-2 w-full rounded-md border border-input bg-background p-3"/></label>}</div>
      {message&&<p role="alert" className="mt-4 text-destructive">{message}</p>}{verified&&<p role="status" className="mt-4 flex items-center gap-2 text-primary"><ShieldCheck/> {nickname??'Player verified'}</p>}
      <div className="mt-5 flex flex-wrap gap-3">{!signedIn?<Button asChild><Link to="/auth" search={{redirect:`/games/${slug}`}}>Sign in to purchase</Link></Button>:<>{active.definition.supported&&<Button variant="outline" disabled={busy} onClick={verify}><ShieldCheck/>Verify player</Button>}<Button disabled={busy||(active.definition.supported&&!verified)} onClick={checkout}>{busy?'Please wait…':`Continue · ₹${(Number(active.price)*quantity).toFixed(2)}`}</Button></>}</div>
    </section>}
  </main>;
}
