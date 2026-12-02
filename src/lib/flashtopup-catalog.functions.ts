import { fetchAllRows } from "./fetch-all-rows";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Dynamic supplier catalog.
 *
 * Public functions read only the safe, customer-facing columns (never supplier
 * cost or raw supplier payloads). Admin functions re-verify the admin role.
 */

export type PublicGame = {
  id: string;
  slug: string | null;
  name: string;
  region: string | null;
  category: string | null;
  icon_url: string | null;
  featured: boolean;
  packages: number;
  available: boolean;
  from_price: number | null;
};

export type PublicPackage = {
  id: string;
  service_code: string;
  service_name: string;
  description: string | null;
  price: number | null;
  currency: string | null;
  min_quantity: number;
  max_quantity: number;
  available: boolean;
  requires_validation: boolean;
  input_fields: string[];
  /** Storefront product slug when this package is mapped to a store product. */
  checkout_slug: string | null;
};

const toStringArray = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

const displayName = (row: { display_name: string | null; name: string }) => row.display_name || row.name;

/** Server-side publishable client for anonymous catalog reads. */
async function publicClient() {
  const { createClient } = await import("@supabase/supabase-js");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input: any, init: any) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

/** Public catalog uses the same compatibility policy as checkout. */
export const listPublicGames = createServerFn({ method: "GET" }).handler(async (): Promise<PublicGame[]> => {
  const { loadStorefront, publicStorefrontClient } = await import('./storefront.server');
  const { packageDefinition, purchasable } = await import('./storefront-policy');
  const products = await loadStorefront(await publicStorefrontClient());
  return products.flatMap(p => {
    const eligible = p.packages.filter(s => !packageDefinition(p,s).exclusion);
    if (!eligible.length) return [];
    const priced = eligible.filter(s => purchasable(p,s));
    return [{ id:p.id, slug:p.slug, name:p.name, region:p.region, category:p.product_type === 'giftcard' ? 'Gift cards' : 'Top-ups', icon_url:p.icon_url, featured:p.featured, packages:eligible.length, available:priced.length>0, from_price:priced.length ? Math.min(...priced.map(s=>Number(s.price))) : null }];
  });
});
export const getPublicGame = createServerFn({ method: "GET" }).inputValidator(z.object({slug:z.string().trim().min(1).max(160)})).handler(async ({data}) => {
  const {loadStorefront, publicStorefrontClient} = await import('./storefront.server');
  const {packageDefinition, purchasable} = await import('./storefront-policy');
  const product = (await loadStorefront(await publicStorefrontClient())).find(p => p.slug === data.slug);
  if (!product) return null;
  const packages = product.packages.filter(s=>!packageDefinition(product,s).exclusion).map(s=>{const d=packageDefinition(product,s);return {id:s.id,service_name:s.service_name,price:s.price,approved:s.approved,min_quantity:s.min_quantity,max_quantity:s.max_quantity,available:purchasable(product,s),definition:{supported:d.supported,gift:d.gift,fields:d.fields.map(f=>({name:f.name,label:f.label,required:f.required,placeholder:f.placeholder,choices:f.choices}))}};});
  if (!packages.length) return null;
  const {packages:unused,raw,validation_code,...game} = product;
  return {game,packages};
});

/* ------------------------------------------------------------------ *
 * Admin
 * ------------------------------------------------------------------ */

export const getCatalogOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);

    const { data: games } = await context.supabase
      .from("supplier_products")
      .select("id, supplier_key, product_code, slug, name, display_name, region, category, icon_url, active, enabled, featured, hidden, validation_code, updated_at")
      .order("name", { ascending: true });

    // Supplier costs are column-restricted; read them with the service client after the admin check.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const services = await fetchAllRows<any>(() =>
      (supabaseAdmin as any)
        .from("supplier_services")
        .select("supplier_product_id, supplier_price, customer_price_inr, available, active")
        .order("id"),
    );

    const { data: runs } = await context.supabase
      .from("supplier_sync_runs")
      .select("id, kind, status, started_at, finished_at, products_total, products_added, products_updated, products_disabled, services_total, pages_fetched, error")
      .order("started_at", { ascending: false })
      .limit(5);

    const agg = new Map<string, { packages: number; available: number; cost: number | null; sell: number | null }>();
    for (const s of services ?? []) {
      const e = agg.get(s.supplier_product_id) ?? { packages: 0, available: 0, cost: null, sell: null };
      e.packages += 1;
      if (s.available && s.active) e.available += 1;
      if (typeof s.supplier_price === "number" && (e.cost === null || s.supplier_price < e.cost)) e.cost = s.supplier_price;
      if (s.customer_price_inr != null && (e.sell === null || Number(s.customer_price_inr) < e.sell)) e.sell = Number(s.customer_price_inr);
      agg.set(s.supplier_product_id, e);
    }

    const rows = (games ?? []).map((g: any) => {
      const a = agg.get(g.id);
      return {
        ...g,
        packages: a?.packages ?? 0,
        availablePackages: a?.available ?? 0,
        fromCost: a?.cost ?? null,
        fromPrice: a?.sell ?? null,
        profit: a && a.cost !== null && a.sell !== null ? Number((a.sell - a.cost).toFixed(2)) : null,
      };
    });

    return {
      games: rows,
      totals: {
        games: rows.length,
        active: rows.filter((r) => r.active && r.enabled && !r.hidden).length,
        unavailable: rows.filter((r) => r.packages > 0 && r.availablePackages === 0).length,
        packages: rows.reduce((n, r) => n + r.packages, 0),
      },
      runs: runs ?? [],
    };
  });

export const runSupplierCatalogSync = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { runCatalogSync } = await import("./flashtopup-catalog.server");
    return runCatalogSync(supabaseAdmin);
  });

export const refreshSupplierPrices = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { refreshCatalogPrices } = await import("./flashtopup-catalog.server");
    return refreshCatalogPrices(supabaseAdmin);
  });

export const updateCatalogGame = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      enabled: z.boolean().optional(),
      featured: z.boolean().optional(),
      hidden: z.boolean().optional(),
      display_name: z.string().trim().max(120).nullable().optional(),
      category: z.string().trim().max(80).nullable().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { id, ...patch } = data;
    const { error } = await context.supabase.from("supplier_products").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listPricingRules = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("pricing_rules")
      .select("id, scope, scope_value, markup_type, markup_value, priority, active, updated_at")
      .order("priority", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const savePricingRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid().nullable().optional(),
      scope: z.enum(["global", "category", "product"]),
      scope_value: z.string().trim().max(120).nullable(),
      markup_type: z.enum(["percent", "fixed"]),
      markup_value: z.number().min(-100).max(100000),
      priority: z.number().int().min(0).max(1000).default(0),
      active: z.boolean().default(true),
    }),
  )
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { id, ...row } = data;
    const query = id
      ? context.supabase.from("pricing_rules").update(row).eq("id", id)
      : context.supabase.from("pricing_rules").insert(row);
    const { error } = await query;
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deletePricingRule = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("pricing_rules").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Admin diagnostics: which egress IP does the supplier see? */
export const getSupplierConnectivity = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertAdmin } = await import("./flashtopup-admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { flashtopupRequestTraced } = await import("./flashtopup.server");
    const trace = await flashtopupRequestTraced("/products");
    let egressIp: string | null = null;
    try {
      const res = await fetch("https://api.ipify.org?format=json");
      egressIp = ((await res.json()) as { ip?: string }).ip ?? null;
    } catch {
      /* diagnostics only */
    }
    return {
      ok: trace.ok,
      status: trace.status,
      egressIp,
      response: trace.rawResponse.slice(0, 800),
      error: trace.error,
      durationMs: trace.durationMs,
    };
  });
