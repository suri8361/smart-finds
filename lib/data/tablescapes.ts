import type { HolidayType, Product } from "@/types/catalog";
import { getPublicProductBySlug } from "@/lib/data/products";
import { remotePhoto } from "@/lib/photos";

/**
 * Curated "Shop the Table" tablescapes. Each entry pairs a full tablescape
 * setup photo (served from the data branch via `remotePhoto`) with the live
 * catalog product slugs that build the look, so titles, prices, photos, and
 * affiliate links automatically stay in sync with `catalog.json`.
 *
 * Reusable across any holiday (Chanukah, Rosh Hashanah, Sukkos, Pesach) or
 * Shabbos tables — just add a new entry below.
 */
export interface TablescapeDefinition {
  slug: string;
  title: string;
  subtitle: string;
  /** Holiday chips where this tablescape appears (also shown under All on Yom Tov & Holidays). */
  holidays: HolidayType[];
  /** Path under /finds/... — resolved via remotePhoto() so it loads from GitHub Pages. */
  image: string;
  /** Framing hint: portrait tablescapes use a taller frame so candlesticks & place settings aren't cropped. */
  imageAspect: "landscape" | "portrait";
  /** Concise store badge shown on the showcase header. */
  storeLabel: string;
  /** Product slugs from catalog.json in table-building order. */
  productSlugs: string[];
}

export interface ResolvedTablescape {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  imageAspect: "landscape" | "portrait";
  storeLabel: string;
  products: Product[];
}

export const tablescapes: TablescapeDefinition[] = [
  {
    slug: "black-white-chanukah-table-edit",
    title: "Black & White Chanukah Table Edit",
    subtitle: "Crisp monochrome plates, woven tasseled runner, warm red candlelight & wooden dreidels",
    holidays: ["chanukah"],
    image: "/finds/chanukah-black-white-table-edit-setup.jpg",
    imageAspect: "landscape",
    storeLabel: "Amazon",
    productSlugs: [
      "black-plastic-tablecloths-4-pack",
      "braided-cotton-table-runner-tassels-chanukah",
      "white-scalloped-disposable-plates-50-pcs",
      "black-heavy-duty-middle-plates-80-pcs",
      "hammered-silver-plastic-cutlery-180-pcs",
      "black-plastic-stemware-goblets-12-pcs",
      "black-white-striped-cocktail-napkins-chanukah",
      "burgundy-satin-ribbon-table-decor",
      "artificial-white-orchid-stems-5-pcs",
      "faux-orchid-leaves-table-decor-6-pcs",
      "red-flameless-pillar-candles-remote",
      "red-flameless-tea-light-candles-12-pack",
      "natural-wood-chanukah-dreidels-10-pack",
    ],
  },
  {
    slug: "black-gold-chanukah-table-setup",
    title: "Black & Gold Chanukah Table Setup",
    subtitle: "Black velvet tablecloth, gold beaded chargers, burgundy roses & tall black tapers",
    holidays: ["chanukah"],
    image: "/finds/chanukah-black-gold-table-setup.jpg",
    imageAspect: "portrait",
    storeLabel: "Amazon",
    productSlugs: [
      "black-velvet-rectangular-tablecloth-90x132",
      "gold-beaded-charger-plates-12-pack",
      "black-and-gold-rim-plates-100-pcs",
      "gold-plastic-flatware-set-300-pcs",
      "black-vintage-goblet-glasses-12-pcs",
      "burgundy-cloth-napkins-set-of-12",
      "gold-hammered-napkin-rings-12-pcs",
      "burgundy-rose-floral-garland-runner",
      "burgundy-white-rose-centerpieces-10-pcs",
      "black-taper-candles-24-pack",
      "gold-taper-candlestick-holders-6-pcs",
    ],
  },
  {
    slug: "navy-silver-chanukah-table-setup",
    title: "Navy & Silver Chanukah Table Setup",
    subtitle: "Deep navy velvet, silver chargers, white hydrangeas, blue goblets & crystal dreidels",
    holidays: ["chanukah"],
    image: "/finds/chanukah-navy-silver-table-setup.jpg",
    imageAspect: "portrait",
    storeLabel: "Temu + Amazon",
    productSlugs: [
      "navy-velvet-rectangular-tablecloth-temu",
      "silver-charger-plates-12-pack-temu",
      "navy-silver-vintage-trim-plates-100-pcs",
      "silver-vintage-embossed-flatware-150-pcs",
      "blue-vintage-plastic-goblets-36-pack",
      "satin-cloth-napkins-60-pcs-white",
      "silver-rhinestone-napkin-rings-temu",
      "white-rose-hydrangea-flower-balls-2-pcs",
      "ivory-taper-candles-30-pack-temu",
      "silver-taper-candlestick-holders-6-pcs",
      "crystal-glass-chanukah-dreidels-2-pcs",
    ],
  },
];

/** Resolve live tablescapes for a holiday filter (undefined = All Yom Tov & Holidays). */
export function getTablescapesForHoliday(holiday?: string): ResolvedTablescape[] {
  const matching = holiday
    ? tablescapes.filter((t) => t.holidays.includes(holiday as HolidayType))
    : tablescapes;

  return matching
    .map((entry) => {
      const resolvedProducts = entry.productSlugs
        .map((slug) => getPublicProductBySlug(slug))
        .filter((p): p is Product => Boolean(p));
      return {
        slug: entry.slug,
        title: entry.title,
        subtitle: entry.subtitle,
        image: remotePhoto(entry.image) ?? entry.image,
        imageAspect: entry.imageAspect,
        storeLabel: entry.storeLabel,
        products: resolvedProducts,
      };
    })
    .filter((entry) => entry.products.length > 0);
}
