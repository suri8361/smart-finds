import type { AudienceType, KidsForType, Product, ProductCategoryType } from "@/types/catalog";
import { productCategories } from "@/lib/data/productCategories";
import { holidayChips } from "@/lib/data/holidays";

/**
 * Shopper / type / holiday filters for category pages and the header menus.
 * Everything is computed from the product data, and a chip with no products
 * behind it is never shown.
 */

const KID_AUDIENCES: AudienceType[] = ["girls", "boys", "toddler-girl", "toddler-boy", "baby-girl", "baby-boy", "unisex-kids"];
const GIRL_AUDIENCES: AudienceType[] = ["girls", "toddler-girl", "baby-girl"];
const BOY_AUDIENCES: AudienceType[] = ["boys", "toddler-boy", "baby-boy"];
/** Item types that are kids finds even without a kids audience. */
const KID_CATEGORIES: ProductCategoryType[] = ["toys", "baby-gear"];

/** Kids clothing (a kids audience) or a toy / baby-gear find. */
export function isKidsFind(product: Product): boolean {
  return (!!product.audience && KID_AUDIENCES.includes(product.audience)) || KID_CATEGORIES.includes(product.category);
}

/**
 * Girls / boys / both for a kids find (Sara, Nov 2, 2026: the Kids section is split into Girls and Boys).
 * Uses `kidsFor` when the data has it; otherwise works it out from `audience` (unsure → both).
 */
export function kidsForOf(product: Product): KidsForType | undefined {
  if (!isKidsFind(product)) return undefined;
  if (product.kidsFor === "girls" || product.kidsFor === "boys" || product.kidsFor === "both") return product.kidsFor;
  if (product.audience && GIRL_AUDIENCES.includes(product.audience)) return "girls";
  if (product.audience && BOY_AUDIENCES.includes(product.audience)) return "boys";
  return "both";
}

/** Shows under Girls ("girls" or "both"). */
export const isForGirls = (product: Product) => {
  const who = kidsForOf(product);
  return who === "girls" || who === "both";
};

/** Shows under Boys ("boys" or "both"). */
export const isForBoys = (product: Product) => {
  const who = kidsForOf(product);
  return who === "boys" || who === "both";
};

/**
 * Suspender skirts / suspender dresses appear under BOTH Skirts and Dresses
 * (Sara, Nov 8, 2026) without altering stored `catalog.json` category values.
 * Scoped to skirt/dress/set items whose name or slug describes a suspender
 * skirt/dress so blouses ("pairs with a suspender skirt") and suspender
 * leggings are never pulled in.
 */
export function isSuspenderSkirt(product: Product): boolean {
  if (product.category !== "skirts" && product.category !== "dresses" && product.category !== "sets") {
    return false;
  }
  const text = `${product.name} ${product.slug}`.toLowerCase();
  if (!text.includes("suspender")) return false;
  return /\b(skirt|dress|pinafore|jumper)\b/.test(text);
}

/** Whether a product belongs to a specific ProductCategoryType (primary, secondary, or suspender-skirt rule). */
export function productMatchesCategory(product: Product, category: ProductCategoryType): boolean {
  if (product.category === category) return true;
  if (product.secondaryCategories?.includes(category)) return true;
  if ((category === "skirts" || category === "dresses") && isSuspenderSkirt(product)) return true;
  return false;
}

export interface ShopperFilter {
  value: string;
  label: string;
  /** Kids sub-filters show in a second row once Kids (or one of them) is picked. */
  kids?: boolean;
  match: (product: Product) => boolean;
}

export const shopperFilters: ShopperFilter[] = [
  { value: "women", label: "Women", match: (p) => p.audience === "women" || p.audience === "unisex-adult" },
  { value: "men", label: "Men", match: (p) => p.audience === "men" || p.audience === "unisex-adult" },
  { value: "kids", label: "Kids", match: (p) => !!p.audience && KID_AUDIENCES.includes(p.audience) },
  { value: "maternity", label: "Maternity", match: (p) => p.maternity === true },
  { value: "girls", label: "Girls", kids: true, match: isForGirls },
  { value: "boys", label: "Boys", kids: true, match: isForBoys },
  {
    value: "baby-toddler",
    label: "Baby & Toddler",
    kids: true,
    match: (p) => !!p.audience && ["toddler-girl", "toddler-boy", "baby-girl", "baby-boy"].includes(p.audience),
  },
];

export function getShopperFilter(value: string | undefined): ShopperFilter | undefined {
  return value ? shopperFilters.find((filter) => filter.value === value) : undefined;
}

export function filterByShopper(products: Product[], value: string | undefined): Product[] {
  const filter = getShopperFilter(value);
  return filter ? products.filter(filter.match) : products;
}

export interface TypeFilterOption {
  value: string;
  label: string;
  match: (product: Product) => boolean;
}

/**
 * Type filter definitions — preserves the vocabulary order from
 * `productCategories`, merging Sweaters + Cardigans into one unified
 * "Sweaters & Cardigans" chip and labelling `coats-jackets` as
 * "Jackets & Coats" (Sara, Nov 8, 2026) while keeping `catalog.json` values
 * intact.
 */
const typeFilterDefs: TypeFilterOption[] = (() => {
  const defs: TypeFilterOption[] = [];
  let addedSweaters = false;
  for (const category of productCategories) {
    if (category.value === "sweaters" || category.value === "cardigans") {
      if (!addedSweaters) {
        addedSweaters = true;
        defs.push({
          value: "sweaters-cardigans",
          label: "Sweaters & Cardigans",
          match: (p) => productMatchesCategory(p, "sweaters") || productMatchesCategory(p, "cardigans"),
        });
      }
      continue;
    }
    defs.push({
      value: category.value,
      label: category.label,
      match: (p) => productMatchesCategory(p, category.value),
    });
  }
  return defs;
})();

/** Normalize legacy `?type=sweaters` or `?type=cardigans` query params to the merged filter. */
export function normalizeTypeParam(value: string | undefined): string | undefined {
  if (value === "sweaters" || value === "cardigans") return "sweaters-cardigans";
  return value;
}

export function filterByType(products: Product[], value: string | undefined): Product[] {
  const normalized = normalizeTypeParam(value);
  if (!normalized) return products;
  const def = typeFilterDefs.find((option) => option.value === normalized);
  return def ? products.filter(def.match) : products;
}

export function filterByHoliday(products: Product[], value: string | undefined): Product[] {
  return value ? products.filter((product) => product.holidays?.includes(value as never)) : products;
}

/** Item types present in `products`, in vocabulary order, with counts. */
export function typeOptions(products: Product[]): { value: string; label: string; count: number }[] {
  return typeFilterDefs
    .map((option) => ({
      value: option.value,
      label: option.label,
      count: products.filter(option.match).length,
    }))
    .filter((option) => option.count > 0);
}

/** Holidays (with their own chip) present in `products`, in calendar order. */
export function holidayOptions(products: Product[]): { value: string; label: string; count: number }[] {
  return holidayChips
    .map((holiday) => ({
      value: holiday.value,
      label: holiday.label,
      count: products.filter((product) => product.holidays?.includes(holiday.value)).length,
    }))
    .filter((option) => option.count > 0);
}

/** Shopper chips with products behind them. */
export function shopperOptions(products: Product[]): (ShopperFilter & { count: number })[] {
  return shopperFilters
    .map((filter) => ({ ...filter, count: products.filter(filter.match).length }))
    .filter((option) => option.count > 0);
}
