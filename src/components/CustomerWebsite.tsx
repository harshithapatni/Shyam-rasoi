"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Instagram, Phone } from "lucide-react";
import { DEFAULT_GALLERY } from "@/data/defaults";
import { useSyamStore } from "@/hooks/useSyamStore";
import { formatINR, safeExternalUrl } from "@/lib/billing";
import { groupMenuDishes } from "@/lib/menuGrouping";
import type { GalleryItem } from "@/types/restaurant";
import { DishCard } from "./DishCard";
import { QrCodeSvg } from "./QrCodeSvg";
import { ScrollHeroVideo } from "./ScrollHeroVideo";
import { SignatureScrollStage } from "./SignatureScrollStage";

export function CustomerWebsite() {
  const { settings, categories, menu, offers } = useSyamStore();
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("table");

  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showAllHome, setShowAllHome] = useState(false);
  const [toast, setToast] = useState("");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [qrUrl, setQrUrl] = useState(`https://${settings.domain}/menu`);

  const zomatoHref = safeExternalUrl(
    settings.zomatoUrl,
    "https://www.zomato.com/ncr/shyam-rasoi-6-palam-new-delhi/order"
  );
  const swiggyHref = safeExternalUrl(
    settings.swiggyUrl,
    "https://www.swiggy.com/city/delhi/shyam-rasoi-mohan-nagar-sagarpur-rest1063903"
  );
  const instagramHref = safeExternalUrl(
    settings.instagramUrl,
    "https://www.instagram.com/shyamrasoisagarpur27?utm_source=qr&bqrl=MWwxZHJtc2h1dDR3bw%3D%3D"
  );
  const logoSrc = (settings.logoUrl || "/images/logo.jpg").trim() || "/images/logo.jpg";
  const phoneHref = `tel:${settings.phone.replace(/\s+/g, "")}`;
  const instagramHandle = useMemo(() => {
    try {
      const path = new URL(instagramHref).pathname.replace(/^\/+|\/+$/g, "");
      return path ? `@${path.split("/")[0]}` : "@shyamrasoisagarpur27";
    } catch {
      return "@shyamrasoisagarpur27";
    }
  }, [instagramHref]);
  const videoSrc = (settings.heroVideoUrl || "/videos/hero-scroll.mp4").trim();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.protocol.startsWith("http")) {
      setQrUrl(`${window.location.origin}/menu`);
    } else {
      setQrUrl(`https://${settings.domain || "syamrasoi.in"}/menu`);
    }
  }, [settings.domain]);

  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const groupedDishes = useMemo(() => groupMenuDishes(menu), [menu]);

  const bestsellers = useMemo(
    () => groupedDishes.filter((d) => d.bestseller).slice(0, 4),
    [groupedDishes]
  );

  const filterTabs = useMemo(() => ["All", "Bestsellers", ...categories], [categories]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groupedDishes.filter((dish) => {
      if (activeCategory === "Bestsellers" && !dish.bestseller) return false;
      if (
        activeCategory !== "All" &&
        activeCategory !== "Bestsellers" &&
        dish.category !== activeCategory
      ) {
        return false;
      }
      if (q) {
        const hay = `${dish.name} ${dish.description} ${dish.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupedDishes, activeCategory, search]);

  const visibleMenu = useMemo(() => {
    if (search.trim() || showAllHome) return filteredMenu;
    return filteredMenu.slice(0, 6);
  }, [filteredMenu, search, showAllHome]);

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Coupon ${code} copied!`);
  };

  return (
    <div className="customer-theme">
      {/* Ultra-Minimal Edem-Style Header */}
      <header className={`edem-header ${scrolled ? "scrolled" : ""}`}>
        <div className="container edem-nav-inner">
          <a href="#top" className="edem-brand">
            <span className="edem-brand-crest">
              <img src={logoSrc} alt={`${settings.name} logo`} />
            </span>
            <span className="edem-brand-wordmark">{settings.name}</span>
          </a>

          <nav className={`edem-nav-links ${mobileNavOpen ? "open" : ""}`} aria-label="Primary">
            <a href="#top" onClick={() => setMobileNavOpen(false)}>Home</a>
            <a href="#signatures" onClick={() => setMobileNavOpen(false)}>About Us</a>
            <Link href="/menu" onClick={() => setMobileNavOpen(false)}>Menu</Link>
            <a href="#offers" onClick={() => setMobileNavOpen(false)}>Offers</a>
            <a href="#order" onClick={() => setMobileNavOpen(false)}>Order Online</a>
            <a href="#visit" onClick={() => setMobileNavOpen(false)}>Visit</a>
          </nav>

          <button
            className="edem-mobile-toggle"
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileNavOpen((o) => !o)}
          >
            {mobileNavOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <main id="top">
        <ScrollHeroVideo
          restaurantName={settings.name}
          videoSrc={videoSrc}
          zomatoHref={zomatoHref}
          swiggyHref={swiggyHref}
          tableParam={tableParam}
        />

        {/* Signatures: Desktop Side-Slide Showcase (GIF-ready) vs Mobile Swipe Strip */}
        <div id="signatures">
          <SignatureScrollStage menu={menu} />

          <section className="section mobile-only-signatures">
            <div className="container">
              <div className="section-head" style={{ marginBottom: "1.25rem" }}>
                <div>
                  <div className="eyebrow">Chef&apos;s Signatures</div>
                  <h2 className="section-title">Guest Bestsellers</h2>
                </div>
                <Link href="/menu" className="edem-link-subtle">
                  Full Menu →
                </Link>
              </div>
              <div className="mobile-sig-list">
                {bestsellers.map((dish) => (
                  <div key={dish.key} className="mobile-sig-row">
                    <img src={dish.image} alt={dish.name} loading="lazy" />
                    <div className="mobile-sig-info">
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <span className="veg-mark" aria-hidden="true" />
                        <strong>{dish.name}</strong>
                      </div>
                      <span>{dish.category}</span>
                    </div>
                    <strong className="mobile-sig-price">
                      {formatINR(dish.variants[0]?.price ?? 0)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Curated Minimal Menu Preview */}
        <section className="section edem-surface-alt reveal" id="menu">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  <span className="veg-mark" aria-hidden="true" /> Pure Vegetarian Menu
                </div>
                <h2 className="section-title">From the Kitchen</h2>
                <p className="section-desc">
                  Explore highlights below or open the full {groupedDishes.length}-dish menu with Quarter, Half &amp; Full portions.
                </p>
              </div>
              <Link href="/menu" className="edem-btn-primary-outline">
                Full Menu ({groupedDishes.length}) →
              </Link>
            </div>

            <div className="menu-toolbar">
              <div className="category-pills" role="tablist" aria-label="Menu categories">
                {filterTabs.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`cat-pill ${activeCategory === cat ? "active" : ""}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="menu-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search paneer, dal, naan..."
                aria-label="Search menu dishes"
              />
            </div>

            <div className="menu-grid">
              {visibleMenu.length === 0 ? (
                <p style={{ gridColumn: "1 / -1", color: "var(--ink-muted)" }}>
                  No dishes match your filter. Try another category or search term.
                </p>
              ) : (
                visibleMenu.map((dish) => <DishCard key={dish.key} dish={dish} />)
              )}
            </div>

            {filteredMenu.length > 6 && !search.trim() && (
              <div className="menu-more-bar">
                <button
                  type="button"
                  className="edem-btn-subtle-outline"
                  onClick={() => setShowAllHome((v) => !v)}
                >
                  {showAllHome ? "Show Less" : `Show All ${filteredMenu.length} Here`}
                </button>
                <Link href="/menu" className="edem-btn-sage">
                  Open Digital QR Menu →
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Offers */}
        <section className="section reveal" id="offers">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Dining Privileges</div>
                <h2 className="section-title">Offers &amp; Combos</h2>
              </div>
            </div>
            <div className="offers-grid">
              {offers.map((offer) => (
                <div key={offer.id} className="offer-card">
                  <div>
                    <span className="offer-badge">{offer.badge}</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.description}</p>
                  </div>
                  <div className="coupon-row">
                    <span className="coupon-code">{offer.code}</span>
                    <button
                      type="button"
                      className="btn-copy"
                      onClick={() => copyCoupon(offer.code)}
                    >
                      Copy Code
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Direct Order Banner */}
        <section className="section edem-surface-alt reveal" id="order">
          <div className="container">
            <div className="order-banner">
              <div>
                <div className="eyebrow">Direct Delivery</div>
                <h2>Order {settings.name} at Home</h2>
                <p>
                  Fresh pure vegetarian meals delivered straight from our kitchen via our official Zomato and Swiggy storefronts.
                </p>
              </div>
              <div className="order-buttons-box">
                <a
                  className="btn btn-zomato btn-order-lg"
                  href={zomatoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    Order on <strong>Zomato</strong>
                  </span>
                  <span>↗</span>
                </a>
                <a
                  className="btn btn-swiggy btn-order-lg"
                  href={swiggyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    Order on <strong>Swiggy</strong>
                  </span>
                  <span>↗</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="section reveal" id="gallery">
          <div className="container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Culinary Craft</div>
                <h2 className="section-title">Inside the Kitchen</h2>
              </div>
            </div>
            <div className="gallery-grid">
              {DEFAULT_GALLERY.map((item) => (
                <div
                  key={item.caption}
                  className="gallery-item"
                  onClick={() => setLightboxItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setLightboxItem(item);
                  }}
                >
                  <img src={item.src} alt={item.caption} loading="lazy" />
                  <div className="gallery-caption">{item.caption}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Visit & QR */}
        <section className="section edem-surface-alt reveal" id="visit">
          <div className="container visit-grid">
            <div>
              <div className="eyebrow">Visit Us</div>
              <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                Dine at {settings.name}
              </h2>
              <p className="edem-visit-details">
                <strong>Address:</strong> {settings.address}
                <br />
                <strong>Hours:</strong> {settings.hours}
                <br />
                <strong>Phone:</strong> <a href={phoneHref}>{settings.phone}</a>
                <br />
                <strong>Instagram:</strong>{" "}
                <a href={instagramHref} target="_blank" rel="noopener noreferrer">
                  {instagramHandle} ↗
                </a>
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                <a className="edem-btn-sage" href={phoneHref}>
                  <Phone size={15} aria-hidden="true" />
                  Call Restaurant
                </a>
                <a
                  className="edem-btn-subtle-outline"
                  href={instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Instagram size={15} aria-hidden="true" />
                  Instagram
                </a>
                <Link href="/pos" className="edem-btn-subtle-outline">
                  Staff POS &amp; KOT
                </Link>
              </div>
            </div>

            <div className="visit-card">
              <div className="qr-frame">
                <QrCodeSvg value={qrUrl} size={136} />
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: "0.25rem" }}>
                  Table QR Menu
                </div>
                <h3
                  style={{
                    margin: "0 0 0.4rem",
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontSize: "1.55rem"
                  }}
                >
                  Scan for Digital Menu
                </h3>
                <p style={{ margin: "0 0 0.85rem", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                  Customers scan this QR at any table to open the formatted menu immediately.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
                  <Link href="/menu" className="edem-link-subtle">
                    Preview QR Menu →
                  </Link>
                  <Link href="/pos?tab=qr" className="edem-link-accent">
                    Print Table QR Cards →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="edem-brand-crest">
              <img src={logoSrc} alt={`${settings.name} logo`} />
            </span>
            <div>
              <strong
                style={{
                  color: "#f8f5ee",
                  fontFamily: "var(--font-display), Georgia, serif",
                  fontSize: "1.35rem"
                }}
              >
                {settings.name}
              </strong>
              <div style={{ fontSize: "0.8rem", marginTop: "0.2rem" }}>
                {settings.phone} • FSSAI Lic. {settings.fssai}
              </div>
            </div>
          </div>
          <div className="footer-links">
            <Link href="/menu">Digital Menu</Link>
            <a href="#offers">Offers</a>
            <a href={instagramHref} target="_blank" rel="noopener noreferrer">
              {instagramHandle}
            </a>
            <a href={zomatoHref} target="_blank" rel="noopener noreferrer">
              Zomato
            </a>
            <a href={swiggyHref} target="_blank" rel="noopener noreferrer">
              Swiggy
            </a>
            <Link href="/pos">Staff POS &amp; KOT</Link>
          </div>
        </div>
        <div className="container footer-bottom-pureveg">
          <span className="veg-mark" aria-hidden="true" />
          <span>{settings.tagline}</span>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar */}
      <div className="mobile-order-bar" aria-label="Quick mobile actions">
        <Link href="/menu" className="btn btn-sm btn-outline-light">
          Menu
        </Link>
        <a
          className="btn btn-sm btn-zomato"
          href={zomatoHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Zomato
        </a>
        <a
          className="btn btn-sm btn-swiggy"
          href={swiggyHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Swiggy
        </a>
      </div>

      {/* Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="lightbox-inner">
            <img src={lightboxItem.src} alt={lightboxItem.caption} />
            <div className="lightbox-bar">
              <span>{lightboxItem.caption}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={() => setLightboxItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
