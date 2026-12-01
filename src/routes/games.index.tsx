import { createFileRoute } from '@tanstack/react-router';
import { SupplierCatalog, gamesQuery } from '@/components/supplier-catalog';
export const Route = createFileRoute("/games/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(gamesQuery),
  component: SupplierCatalog,
  errorComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-muted-foreground">
      The game catalog is taking a break. Please refresh in a moment.
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center text-sm text-muted-foreground">Catalog not found.</div>
  ),
  head: () => ({
    meta: [
      { title: "All Games & Top-Up Packages | Fatui Market" },
      {
        name: "description",
        content:
          "Browse every game available at Fatui Market — instant top-ups, gift cards and vouchers with live pricing and stock.",
      },
      { property: "og:title", content: "All Games & Top-Up Packages | Fatui Market" },
      {
        property: "og:description",
        content: "Live catalog of game top-ups, gift cards and vouchers with instant delivery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

