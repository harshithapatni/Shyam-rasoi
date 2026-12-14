"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSyamStore } from "@/hooks/useSyamStore";
import { KotBillingPanel } from "./KotBillingPanel";
import { MenuManagerPanel } from "./MenuManagerPanel";
import { QrCardsPanel } from "./QrCardsPanel";
import { SettingsPanel } from "./SettingsPanel";

type PosTab = "pos" | "menu" | "qr" | "settings";

export function PosWorkspace() {
  const store = useSyamStore();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab");

  const [activeTab, setActiveTab] = useState<PosTab>("pos");

  useEffect(() => {
    if (
      initialTab === "pos" ||
      initialTab === "menu" ||
      initialTab === "qr" ||
      initialTab === "settings"
    ) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  return (
    <>
      <header className="pos-topbar no-print">
        <div className="pos-topbar-brand">
          <span className="brand-logo-wrap" style={{ width: 34, height: 34 }}>
            <img
              src={(store.settings.logoUrl || "/images/logo.jpg").trim() || "/images/logo.jpg"}
              alt={`${store.settings.name} logo`}
              className="brand-logo-img"
            />
          </span>
          <span>{store.settings.name} — Staff POS &amp; Manager</span>
        </div>

        <div className="pos-tabs" role="tablist">
          {(
            [
              ["pos", "KOT & Billing"],
              ["menu", "Menu Manager"],
              ["qr", "Table QR Cards"],
              ["settings", "Zomato, Swiggy & GST"]
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`tab-btn ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <Link
          href="/"
          className="btn btn-sm btn-outline"
          style={{
            color: "#fff",
            background: "transparent",
            borderColor: "rgba(255,255,255,0.28)"
          }}
        >
          View Live Website ↗
        </Link>
      </header>

      <main className="pos-shell">
        {activeTab === "pos" && (
          <KotBillingPanel
            settings={store.settings}
            categories={store.categories}
            menu={store.menu}
            offers={store.offers}
            orders={store.orders}
            onSaveOrder={store.addOrder}
            onClearOrders={store.clearOrders}
          />
        )}

        {activeTab === "menu" && (
          <MenuManagerPanel
            categories={store.categories}
            menu={store.menu}
            onAddDish={store.addDish}
            onUpdateDish={store.updateDish}
            onDeleteDish={store.deleteDish}
            onResetAll={store.resetAll}
            onImported={store.refresh}
          />
        )}

        {activeTab === "qr" && <QrCardsPanel settings={store.settings} />}

        {activeTab === "settings" && (
          <SettingsPanel settings={store.settings} onSave={store.updateSettings} />
        )}
      </main>
    </>
  );
}
