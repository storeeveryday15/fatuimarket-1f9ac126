import { resolveCheckIdRequirement, type SupplierField } from './check-id-requirements';

export type CatalogPackage = { id: string; service_code: string; service_name: string; price: number | null; approved: boolean; min_quantity: number; max_quantity: number; available: boolean; validation_code: string | null; input_fields: unknown; raw: unknown };
export type CatalogProduct = { id: string; slug: string; name: string; product_code: string; product_type: string | null; region: string | null; category: string | null; icon_url: string | null; featured: boolean; validation_code: string | null; raw: { fields?: unknown; server?: unknown; check_id_status?: unknown }; packages: CatalogPackage[] };
export type ServerOption = { value: string; label: string };
export function serverOptions(raw: unknown): ServerOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((v): ServerOption[] => {
    if (typeof v === 'string' && v) return [{ value: v, label: v }];
    if (!v || typeof v !== 'object') return [];
    const o = v as Record<string, unknown>;
    const value = o.value ?? o.id;
    if (typeof value !== 'string' && typeof value !== 'number') return [];
    return [{ value: String(value), label: typeof o.label === 'string' ? o.label : String(value) }];
  });
}
export function packageDefinition(product: CatalogProduct, pack: CatalogPackage) {
  const req = resolveCheckIdRequirement(product, pack);
  const gift = ['giftcard', 'voucher'].includes(product.product_type ?? '');
  const fields = gift ? [] : req.fields;
  const rawFields = Array.isArray(product.raw.fields) ? product.raw.fields : [];
  const fieldsWithOptions = fields.map((f) => {
    const source = rawFields.find((v) => v && typeof v === 'object' && (v as Record<string, unknown>).name === f.name) as Record<string, unknown> | undefined;
    const own = serverOptions(source?.options);
    const options = f.role === 'server' ? (serverOptions(product.raw.server).length ? serverOptions(product.raw.server) : own) : own;
    return { ...f, choices: options.length ? options : f.options.map(v => ({ value: v, label: v })) };
  });
  let exclusion: string | null = null;
  if (!['topup', 'giftcard', 'voucher'].includes(product.product_type ?? '')) exclusion = 'Unsupported product type';
  else if (/login|password|credential/i.test(product.product_code + ' ' + JSON.stringify(fields))) exclusion = 'Account-login delivery is excluded';
  else if ((pack.raw as Record<string, unknown> | null)?.product_code && (pack.raw as Record<string, unknown>).product_code !== product.product_code) exclusion = 'Package parent does not match';
  else if (!gift && !fields.length) exclusion = 'Missing supplier input definition';
  else if (fields.some(f => f.required && f.role === 'other')) exclusion = 'Additional account fields need a confirmed order contract';
  return { fields: fieldsWithOptions, supported: !gift && req.supported && !req.unsupportedFields.length, validationCode: req.validationCode, gift, exclusion };
}
export function purchasable(product: CatalogProduct, pack: CatalogPackage) {
  return !packageDefinition(product, pack).exclusion && pack.available && pack.approved && Number.isFinite(pack.price) && Number(pack.price) > 0;
}
export function validateInputs(fields: SupplierField[], inputs: Record<string, string>, choices: Record<string, ServerOption[]> = {}) {
  for (const field of fields) {
    const value = inputs[field.name]?.trim() ?? '';
    if (field.required && !value) throw new Error(`${field.label} is required`);
    if (value.length > 100) throw new Error(`${field.label} is too long`);
    if (value && choices[field.name]?.length && !choices[field.name].some(o => o.value === value)) throw new Error(`Select a valid ${field.label}`);
  }
}
export function supplierOrderStatus(status: string, current: string) {
  if (['refunded', 'refund_pending'].includes(current)) return current;
  if (current === 'completed') return current;
  return status === 'completed' ? 'completed' : status === 'failed' ? 'failed' : 'processing';
}
export function mayFulfil(order: { verified_at?: string | null; utr?: string | null; status: string }) {
  return Boolean(order.verified_at && order.utr && ['paid', 'processing'].includes(order.status));
}
