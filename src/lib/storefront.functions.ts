import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
const inputSchema = z.object({ serviceId: z.string().uuid(), inputs: z.record(z.string().max(100), z.string().max(100)) });
export const checkStorefrontPlayer = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(inputSchema).handler(async ({ data, context }) => {
  const { checkoutDefinition, checkPackage } = await import('./storefront.server');
  const loaded = await checkoutDefinition(context.supabase, data.serviceId, data.inputs);
  return checkPackage(loaded.def, loaded.canonical);
});
export const createStorefrontOrder = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(inputSchema.extend({ quantity: z.number().int().min(1).max(100), key: z.string().uuid(), email: z.string().email().max(254) })).handler(async ({ data, context }) => {
  const { checkoutDefinition, checkPackage } = await import('./storefront.server');
  const loaded = await checkoutDefinition(context.supabase, data.serviceId, data.inputs);
  if (data.quantity < loaded.pack.min_quantity || data.quantity > loaded.pack.max_quantity) throw new Error('Invalid package quantity');
  const check = await checkPackage(loaded.def, loaded.canonical);
  if (!check.verified) throw new Error(check.message ?? 'Player verification failed');
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: code, error } = await supabaseAdmin.rpc('create_supplier_checkout', { _user_id: context.userId, _email: data.email, _service_id: data.serviceId, _inputs: loaded.canonical, _quantity: data.quantity, _key: data.key });
  if (error || !code) throw new Error('Could not create your order. Please check package availability and retry.');
  return { code };
});
