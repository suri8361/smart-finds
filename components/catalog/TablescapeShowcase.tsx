"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronUp, Expand, Sparkles, X } from "lucide-react";
import type { ResolvedTablescape } from "@/lib/data/tablescapes";
import { getOutboundUrl, showsStoredPrice } from "@/lib/affiliate";
import { ProductPrice } from "@/components/product/ProductPrice";
import { PriceNote } from "@/components/product/PriceNote";
import { cn } from "@/lib/utils/cn";

export interface TablescapeShowcaseProps {
  tablescapes: ResolvedTablescape[];
  heading?: string;
  description?: string;
}

const MOBILE_INITIAL_ITEMS = 6;

export function TablescapeShowcase({
  tablescapes,
  heading = "Shop the Table",
  description = "Full tablescape setups with every matching piece linked right underneath.",
}: TablescapeShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState(tablescapes[0]?.slug ?? "");
  const [mobileExpanded, setMobileExpanded] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (tablescapes.length === 0) return null;

  const active = tablescapes.find((t) => t.slug === activeSlug) ?? tablescapes[0];
  const isExpanded = Boolean(mobileExpanded[active.slug]);

  return (
    <section aria-labelledby="shop-the-table-heading" className="flex flex-col gap-5">
      {/* Section Header */}
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-eyebrow font-semibold uppercase tracking-wide text-brand-600">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Curated Tablescapes
          </p>
          <h2 id="shop-the-table-heading" className="mt-1 font-display text-h2 font-bold tracking-tight text-foreground">
            {heading}
          </h2>
          <p className="mt-1 text-sm text-foreground/70">{description}</p>
        </div>
        <span className="text-xs font-medium text-foreground/55">
          {tablescapes.length} {tablescapes.length === 1 ? "complete look" : "complete looks"}
        </span>
      </div>

      {/* Visual Tablescape Picker (all 3 looks visible at a glance, 1-tap switch) */}
      {tablescapes.length > 1 ? (
        <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
          {tablescapes.map((table) => {
            const selected = table.slug === active.slug;
            return (
              <button
                key={table.slug}
                type="button"
                onClick={() => setActiveSlug(table.slug)}
                aria-pressed={selected}
                className={cn(
                  "group flex w-64 shrink-0 items-center gap-3 rounded-2xl border p-2.5 text-left transition-all sm:w-auto",
                  selected
                    ? "border-brand-600 bg-surface shadow-card ring-1 ring-brand-600/20"
                    : "border-border bg-surface/70 hover:border-foreground/30 hover:bg-surface"
                )}
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-taupe-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={table.image}
                    alt={table.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn("line-clamp-2 text-xs font-semibold leading-snug sm:text-sm", selected ? "text-brand-700" : "text-foreground")}>
                    {table.title}
                  </p>
                  <p className="mt-1 text-[11px] text-foreground/55">
                    {table.storeLabel} · {table.products.length} items
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Active Full Tablescape Card: Big Hero Photo on Top + Shoppable Cards Right Underneath */}
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-card">
        {/* Top Banner: Full Tablescape Photo + Editorial Summary */}
        <div
          className={cn(
            "grid border-b border-border bg-surface-muted/60",
            active.imageAspect === "portrait"
              ? "lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]"
              : "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
          )}
        >
          <div className="relative flex items-center justify-center bg-[#191411] p-3 sm:p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.image}
              alt={active.title}
              className={cn(
                "w-auto max-w-full rounded-2xl object-contain shadow-lg",
                active.imageAspect === "portrait" ? "max-h-[440px] sm:max-h-[500px]" : "max-h-[340px] sm:max-h-[400px]"
              )}
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              aria-label={`View full size photo of ${active.title}`}
            >
              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              Full photo
            </button>
          </div>

          <div className="flex flex-col justify-center gap-4 p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-brand-600/10 px-3 py-1 text-xs font-semibold text-brand-700">
                {active.storeLabel}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground/75">
                {active.products.length} pieces in this table
              </span>
            </div>

            <div>
              <h3 className="font-display text-h2 font-bold tracking-tight text-foreground">{active.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/70">{active.subtitle}</p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-surface p-3.5 text-xs leading-relaxed text-foreground/70">
              Every piece on this table is linked below — tap any card to shop directly or open full product details.
            </div>
          </div>
        </div>

        {/* Shoppable Product Cards Right Underneath */}
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-foreground">
              Shop the pieces <span className="font-normal text-foreground/55">({active.products.length})</span>
            </h4>
            <span className="text-xs text-foreground/55">Direct links</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
            {active.products.map((product, index) => {
              const hiddenOnMobile = !isExpanded && index >= MOBILE_INITIAL_ITEMS;
              const hasPrice = showsStoredPrice(product) && product.currentPrice !== undefined;
              return (
                <div
                  key={product.slug}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-foreground/25 hover:shadow-sm",
                    hiddenOnMobile ? "hidden sm:flex" : "flex"
                  )}
                >
                  <Link
                    prefetch={false}
                    href={`/products/${product.slug}`}
                    className="relative block aspect-square overflow-hidden bg-taupe-200/70"
                  >
                    {product.image ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </Link>

                  <div className="flex flex-1 flex-col gap-2 p-2.5 sm:p-3">
                    <Link prefetch={false} href={`/products/${product.slug}`}>
                      <h5 className="line-clamp-2 text-xs font-medium leading-snug text-foreground hover:text-brand-700 sm:text-[13px]">
                        {product.name}
                      </h5>
                    </Link>

                    <div className="mt-auto flex flex-col gap-2 pt-1">
                      <div className="text-xs">
                        <ProductPrice product={product} />
                        <p className={hasPrice ? "mt-0.5 text-[11px] text-foreground/50" : "text-[11px] text-foreground/50"}>
                          {product.store}
                        </p>
                      </div>

                      <a
                        href={getOutboundUrl(product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1 rounded-xl bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
                      >
                        Shop
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile expand/collapse toggle so mobile never feels like a wall */}
          {active.products.length > MOBILE_INITIAL_ITEMS ? (
            <div className="mt-4 sm:hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded((prev) => ({ ...prev, [active.slug]: !isExpanded }))}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30"
              >
                {isExpanded ? (
                  <>
                    Show fewer pieces
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Show all {active.products.length} pieces
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          ) : null}

          <PriceNote className="mt-4" />
        </div>
      </div>

      {/* Full-size Photo Modal */}
      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-h-[90vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-3 -right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface text-foreground shadow-md hover:bg-surface-muted"
              aria-label="Close full photo"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.image}
              alt={active.title}
              className="max-h-[85vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
