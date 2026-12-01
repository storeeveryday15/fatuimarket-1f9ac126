import { createFileRoute, Link } from '@tanstack/react-router';
export const Route=createFileRoute('/products/$slug')({
  head:()=>({meta:[{title:'Product Catalog Updated | Fatui Market'},{name:'description',content:'Browse the current Fatui Market game and gift card catalog.'},{property:'og:title',content:'Product Catalog Updated | Fatui Market'},{property:'og:description',content:'Find approved packages in the current catalog.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'}]}),
  component:()=> <main className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-2xl font-bold">Our catalog has changed</h1><p className="mt-3 text-muted-foreground">Your previous orders remain in your account.</p><Link to="/games" className="mt-6 inline-block font-semibold text-primary">Browse current games and gift cards</Link></main>,
});
