import type { MenuItem } from "@/types/restaurant";

export interface MenuVariant {
  id: string;
  label: string;
  price: number;
}

export interface GroupedMenuDish {
  key: string;
  name: string;
  category: string;
  description: string;
  image: string;
  bestseller: boolean;
  jainAvailable: boolean;
  variants: MenuVariant[];
}

const PORTION_ORDER: Record<string, number> = {
  Quarter: 1,
  Half: 2,
  Full: 3,
  Regular: 4
};

const PORTION_REGEX = /^(.*?)\s*-\s*(Quarter|Half|Full)$/i;

/**
 * Groups "- Quarter", "- Half", and "- Full" variants of the same dish
 * into a single clean menu entry for customers while keeping exact SKUs in POS.
 */
export function groupMenuDishes(items: MenuItem[]): GroupedMenuDish[] {
  const map = new Map<string, GroupedMenuDish>();

  for (const item of items) {
    if (item.available === false) continue;

    const match = item.name.match(PORTION_REGEX);
    const baseName = match ? match[1].trim() : item.name.trim();
    const portionLabel = match
      ? match[2].charAt(0).toUpperCase() + match[2].slice(1).toLowerCase()
      : "Regular";
    const key = `${item.category}::${baseName.toLowerCase()}`;

    const existing = map.get(key);
    if (existing) {
      existing.variants.push({
        id: item.id,
        label: portionLabel,
        price: item.price
      });
      existing.bestseller = existing.bestseller || item.bestseller;
      existing.jainAvailable = existing.jainAvailable || item.jainAvailable;
    } else {
      map.set(key, {
        key,
        name: baseName,
        category: item.category,
        description: item.description,
        image: item.image,
        bestseller: item.bestseller,
        jainAvailable: item.jainAvailable,
        variants: [{ id: item.id, label: portionLabel, price: item.price }]
      });
    }
  }

  for (const group of map.values()) {
    group.variants.sort(
      (a, b) => (PORTION_ORDER[a.label] ?? 99) - (PORTION_ORDER[b.label] ?? 99)
    );
  }

  return Array.from(map.values());
}
