"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useSyamStore } from "@/hooks/useSyamStore";
import { formatINR, safeExternalUrl } from "@/lib/billing";
import { groupMenuDishes, type GroupedMenuDish } from "@/lib/menuGrouping";
import { SyamLogo } from "./SyamLogo";

export function QrDigitalMenu() {
  const { settings, categories, menu, offers } = useSyamStore();
  const searchParams = useSearchParams();
  const tableNo = searchParams.get("table");

  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");
  const [bestsellersOnly, setBestsellersOnly] = useState(false);
  const [toast, setToast] = useState("");

  const groupedDishes = useMemo(() => groupMenuDishes(menu), [menu]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groupedDishes.filter((d) => {
      if (bestsellersOnly && !d.bestseller) return false;
      if (activeCat !== "All" && d.category !== activeCat) return false;
      if (q) {
        const hay = `${d.name} ${d.description} ${d.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupedDishes, activeCat, search, bestsellersOnly]);

  const sections = useMemo(() => {
    const orderedCats = activeCat === "All" ? categories : [activeCat];
    const map = new Map<string, GroupedMenuDish[]>();
    for (const c of orderedCats) map.set(c, []);
    for (const d of filtered) {
      if (!map.has(d.category)) map.set(d.category, []);
      map.get(d.category)?.push(d);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 0);
  }, [filtered, categories, activeCat]);

  const zomatoHref = safeExternalUrl(
    settings.zomatoUrl,
    "https://www.zomato.com/ncr/shyam-rasoi-6-palam-new-delhi/order"
  );
  const swiggyHref = safeExternalUrl(
    settings.swiggyUrl,
    "https://www.swiggy.com/city/delhi/shyam-rasoi-mohan-nagar-sagarpur-rest1063903"
  );

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setToast(`Coupon ${code} copied!`);
    window.setTimeout(() => setToast(""), 2000);
  };

  return (
    <div className="qr-menu-shell customer-theme">
      {/* Branded Dark Header Card */}
      <header className="qr-menu-hero">
        <div className="container qr-menu-hero-inner">
          <div className="qr-menu-top-row">
            <Link href="/" aria-label="Back to Syam Rasoi Home">
              <SyamLogo
                name={settings.name}
                subtitle={settings.tagline}
                logoSrc={settings.logoUrl || "/images/logo.jpg"}
                theme="light"
                size="md"
              />
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {tableNo && (
                <span className="qr-table-pill">
                  <span className="veg-mark" aria-hidden="true" />
                  Table {tableNo}
                </span>
              )}
              <Link
                href="/"
                className="btn btn-sm btn-outline-light"
                style={{ fontSize: "0.78rem" }}
              >
                Home
              </Link>
            </div>
          </div>

          <div className="qr-menu-intro">
            <span className="qr-menu-eyebrow">Digital Dine-In Menu • Freshly Prepared</span>
            <h1>Crafted Pure Veg Delicacies</h1>
            <p>
              {settings.hours} • GST {settings.gstPercent}% applicable on dine-in &amp; takeaway bills.
            </p>
          </div>
        </div>
      </header>

      {/* Sticky Category & Search Toolbar */}
      <div className="qr-menu-sticky-bar">
        <div className="container">
          <div className="qr-menu-search-row">
            <input
              type="search"
              className="qr-menu-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Kadhai Paneer, Dal Makhani, Naan..."
              aria-label="Search digital menu"
            />
            <button
              type="button"
              className={`cat-pill ${bestsellersOnly ? "active" : ""}`}
              onClick={() => setBestsellersOnly((v) => !v)}
            >
              ★ Bestsellers
            </button>
          </div>

          <div className="category-pills" role="tablist" aria-label="Menu Categories">
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${activeCat === cat ? "active" : ""}`}
                onClick={() => setActiveCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Categorized Fine-Dining Menu */}
      <main className="container qr-menu-body">
        {sections.length === 0 ? (
          <div className="qr-menu-empty">
            No dishes found for your search.{" "}
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => {
                setActiveCat("All");
                setSearch("");
                setBestsellersOnly(false);
              }}
            >
              Reset Filter
            </button>
          </div>
        ) : (
          sections.map(([categoryName, dishes]) => (
            <section key={categoryName} className="qr-cat-section">
              <div className="qr-cat-header">
                <h2>{categoryName}</h2>
                <span>{dishes.length} items</span>
              </div>

              <div className="qr-dish-list">
                {dishes.map((dish) => {
                  const multiPortion =
                    dish.variants.length > 1 || dish.variants[0]?.label !== "Regular";
                  return (
                    <article key={dish.key} className="qr-dish-row">
                      <img
                        src={dish.image || "/images/hero-thali.jpg"}
                        alt={dish.name}
                        loading="lazy"
                      />
                      <div className="qr-dish-content">
                        <div className="qr-dish-head">
                          <div className="qr-dish-title">
                            <span className="veg-mark" aria-hidden="true" />
                            <h3>{dish.name}</h3>
                            {dish.bestseller && <span className="qr-best-tag">★ Bestseller</span>}
                            {dish.jainAvailable && <span className="qr-jain-tag">Jain</span>}
                          </div>
                          {!multiPortion && (
                            <strong className="qr-single-price">
                              {formatINR(dish.variants[0]?.price ?? 0)}
                            </strong>
                          )}
                        </div>

                        <p className="qr-dish-desc">{dish.description}</p>

                        {multiPortion && (
                          <div className="portion-pills">
                            {dish.variants.map((v) => (
                              <span key={v.id} className="portion-pill">
                                <span className="portion-label">{v.label}</span>
                                <strong className="portion-price">{formatINR(v.price)}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}

        {/* Active Offers Strip */}
        <section className="qr-offers-strip">
          <div className="eyebrow">Table Offers</div>
          <div className="qr-offers-row">
            {offers.map((off) => (
              <div key={off.id} className="qr-offer-mini">
                <div>
                  <strong>{off.title}</strong>
                  <span>{off.description}</span>
                </div>
                <button
                  type="button"
                  className="btn-copy"
                  onClick={() => copyCode(off.code)}
                >
                  {off.code}
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Order Bar */}
      <footer className="qr-menu-footer">
        <div className="container qr-menu-footer-inner">
          <div>
            <strong>{settings.name}</strong> • 100% Pure Veg • {settings.phone}
          </div>
          <div style={{ display: "flex", gap: "0.55rem", alignItems: "center" }}>
            <a href={`tel:${settings.phone.replace(/\s+/g, "")}`} className="edem-btn-outline" style={{ padding: "0.38rem 0.8rem", fontSize: "0.78rem" }}>
              Call
            </a>
            <a
              className="btn btn-sm btn-zomato"
              href={zomatoHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Order on Zomato ↗
            </a>
            <a
              className="btn btn-sm btn-swiggy"
              href={swiggyHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Order on Swiggy ↗
            </a>
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
