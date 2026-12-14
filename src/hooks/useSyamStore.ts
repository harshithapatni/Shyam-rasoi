"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU,
  DEFAULT_OFFERS,
  DEFAULT_SETTINGS
} from "@/data/defaults";
import { STORE_SYNC_EVENT, syamStorage } from "@/lib/storage";
import type {
  MenuItem,
  Offer,
  OrderRecord,
  RestaurantSettings
} from "@/types/restaurant";

interface StoreSnapshot {
  hydrated: boolean;
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
  orders: OrderRecord[];
}

export function useSyamStore() {
  // Initial SSR-safe defaults match pre-rendered HTML to prevent hydration mismatch
  const [state, setState] = useState<StoreSnapshot>({
    hydrated: false,
    settings: DEFAULT_SETTINGS,
    categories: DEFAULT_CATEGORIES,
    menu: DEFAULT_MENU,
    offers: DEFAULT_OFFERS,
    orders: []
  });

  const refresh = useCallback(() => {
    setState({
      hydrated: true,
      settings: syamStorage.getSettings(),
      categories: syamStorage.getCategories(),
      menu: syamStorage.getMenu(),
      offers: syamStorage.getOffers(),
      orders: syamStorage.getOrders()
    });
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(STORE_SYNC_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORE_SYNC_EVENT, refresh);
    };
  }, [refresh]);

  const updateSettings = useCallback((next: RestaurantSettings) => {
    syamStorage.saveSettings(next);
  }, []);

  const addDish = useCallback((dish: Omit<MenuItem, "id">) => {
    const current = syamStorage.getMenu();
    const created: MenuItem = {
      ...dish,
      id: `sr-${Date.now().toString(36)}`
    };
    syamStorage.saveMenu([created, ...current]);
    return created;
  }, []);

  const updateDish = useCallback((id: string, patch: Partial<MenuItem>) => {
    const current = syamStorage.getMenu();
    const updated = current.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    syamStorage.saveMenu(updated);
  }, []);

  const deleteDish = useCallback((id: string) => {
    const current = syamStorage.getMenu();
    syamStorage.saveMenu(current.filter((item) => item.id !== id));
  }, []);

  const addOrder = useCallback((order: OrderRecord) => {
    const current = syamStorage.getOrders();
    syamStorage.saveOrders([order, ...current]);
  }, []);

  const clearOrders = useCallback(() => {
    syamStorage.saveOrders([]);
  }, []);

  const resetAll = useCallback(() => {
    syamStorage.resetToDefaults();
  }, []);

  return {
    ...state,
    refresh,
    updateSettings,
    addDish,
    updateDish,
    deleteDish,
    addOrder,
    clearOrders,
    resetAll
  };
}
