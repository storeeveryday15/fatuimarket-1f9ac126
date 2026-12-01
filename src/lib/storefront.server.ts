import type { CatalogProduct } from './storefront-policy';
import { packageDefinition, purchasable, validateInputs } from './storefront-policy';

export async function loadStorefront(client: any): Promise<CatalogProduct[]> {
  const { data, error } = await client.rpc('read_supplier_storefront');
  if (error) throw new Error('The catalog is temporarily unavailable');
  return (data ?? []) as CatalogProduct[];
}
export async function publicStorefrontClient() {
  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Catalog configuration unavailable');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
    headers.set('apikey', key); return fetch(input, { ...init, headers });
  } } });
}
export async function checkoutDefinition(client: any, id: string, inputs: Record<string, string>) {
  const products = await loadStorefront(client);
  const product = products.find(p => p.packages.some(s => s.id === id));
  const pack = product?.packages.find(s => s.id === id);
  if (!product || !pack || !purchasable(product, pack)) throw new Error('This package is unavailable or awaiting price approval');
  const def = packageDefinition(product, pack);
  validateInputs(def.fields, inputs, Object.fromEntries(def.fields.map(f => [f.name, f.choices])));
  const canonical: Record<string, string> = {};
  for (const f of def.fields) {
    const value = inputs[f.name]?.trim();
    if (value) canonical[f.role === 'user' ? 'user_id' : f.role === 'server' ? 'server_id' : f.name] = value;
  }
  return { product, pack, def, canonical };
}
export async function checkPackage(def: ReturnType<typeof packageDefinition>, canonical: Record<string, string>) {
  if (!def.supported || !def.validationCode) return { verified: true, nickname: null, message: null, supported: false };
  const { getSupplierProvider } = await import('./supplier-providers.server');
  const provider = getSupplierProvider('flashtopup');
  if (!provider?.checkId) throw new Error('Player verification is temporarily unavailable');
  try {
    const res = await provider.checkId({ validationCode: def.validationCode, userId: canonical.user_id ?? '', serverId: canonical.server_id }) as { ok: boolean; nickname: string | null; status: number | null; message: string | null };
    return { verified: res.ok, nickname: res.nickname, supported: true, message: res.ok ? null : res.status === null || res.status >= 500 ? 'Player verification is temporarily unavailable. Please retry.' : 'Player ID or server could not be verified. Please check your details.' };
  } catch { return { verified: false, nickname: null, supported: true, message: 'Player verification is temporarily unavailable. Please retry.' }; }
}
