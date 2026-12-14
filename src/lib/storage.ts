import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU,
  DEFAULT_OFFERS,
  DEFAULT_SETTINGS
} from "@/data/defaults";
import type {
  BackupBundle,
  MenuItem,
  Offer,
  OrderRecord,
  RestaurantSettings
} from "@/types/restaurant";

const KEYS = {
  MENU: "syam_rasoi_menu_v4",
  CATEGORIES: "syam_rasoi_categories_v3",
  SETTINGS: "syam_rasoi_settings_v5",
  OFFERS: "syam_rasoi_offers_v3",
  ORDERS: "syam_rasoi_orders_v3",
  SEQ: "syam_rasoi_order_seq_v3"
} as const;

export const STORE_SYNC_EVENT = "syam-rasoi-store-sync";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return clone(fallback);
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return clone(fallback);
    return JSON.parse(raw) as T;
  } catch {
    return clone(fallback);
  }
}

function writeJSON<T>(key: string, value: T): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(STORE_SYNC_EVENT));
    return true;
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
    return false;
  }
}

export const syamStorage = {
  getSettings(): RestaurantSettings {
    const saved = readJSON<Partial<RestaurantSettings>>(KEYS.SETTINGS, {});
    return { ...DEFAULT_SETTINGS, ...saved };
  },

  saveSettings(settings: RestaurantSettings): boolean {
    return writeJSON(KEYS.SETTINGS, settings);
  },

  getCategories(): string[] {
    return readJSON<string[]>(KEYS.CATEGORIES, DEFAULT_CATEGORIES);
  },

  saveCategories(categories: string[]): boolean {
    return writeJSON(KEYS.CATEGORIES, categories);
  },

  getMenu(): MenuItem[] {
    return readJSON<MenuItem[]>(KEYS.MENU, DEFAULT_MENU);
  },

  saveMenu(menu: MenuItem[]): boolean {
    return writeJSON(KEYS.MENU, menu);
  },

  getOffers(): Offer[] {
    return readJSON<Offer[]>(KEYS.OFFERS, DEFAULT_OFFERS);
  },

  saveOffers(offers: Offer[]): boolean {
    return writeJSON(KEYS.OFFERS, offers);
  },

  getOrders(): OrderRecord[] {
    return readJSON<OrderRecord[]>(KEYS.ORDERS, []);
  },

  saveOrders(orders: OrderRecord[]): boolean {
    return writeJSON(KEYS.ORDERS, orders.slice(0, 50));
  },

  nextOrderNumbers(): { kotNo: string; billNo: string } {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const seqState = readJSON<{ date: string; seq: number }>(KEYS.SEQ, {
      date: today,
      seq: 0
    });
    const nextSeq = seqState.date === today ? seqState.seq + 1 : 1;
    writeJSON(KEYS.SEQ, { date: today, seq: nextSeq });
    return {
      kotNo: `KOT-${String(nextSeq).padStart(3, "0")}`,
      billNo: `SR-${today.slice(2)}-${String(nextSeq).padStart(3, "0")}`
    };
  },

  exportBundle(): BackupBundle {
    return {
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      categories: this.getCategories(),
      menu: this.getMenu(),
      offers: this.getOffers()
    };
  },

  importBundle(bundle: unknown): void {
    if (!bundle || typeof bundle !== "object") {
      throw new Error("Invalid backup JSON file.");
    }
    const candidate = bundle as Partial<BackupBundle>;
    if (candidate.settings && typeof candidate.settings === "object") {
      this.saveSettings({ ...DEFAULT_SETTINGS, ...candidate.settings });
    }
    if (Array.isArray(candidate.categories)) {
      this.saveCategories(candidate.categories);
    }
    if (Array.isArray(candidate.menu)) {
      this.saveMenu(candidate.menu);
    }
    if (Array.isArray(candidate.offers)) {
      this.saveOffers(candidate.offers);
    }
  },

  resetToDefaults(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(KEYS.MENU);
    window.localStorage.removeItem(KEYS.CATEGORIES);
    window.localStorage.removeItem(KEYS.SETTINGS);
    window.localStorage.removeItem(KEYS.OFFERS);
    window.dispatchEvent(new CustomEvent(STORE_SYNC_EVENT));
  }
};
