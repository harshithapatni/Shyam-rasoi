"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { formatINR } from "@/lib/billing";
import type { MenuItem } from "@/types/restaurant";

interface SignatureScrollStageProps {
  menu: MenuItem[];
}

interface ShowcaseSlot {
  dishId: string;
  mediaSrc: string;
  eyebrow: string;
}

const SIGNATURE_SLOTS: ShowcaseSlot[] = [
  {
    dishId: "sr-101",
    mediaSrc: "/images/plates/kadhai-paneer-combo.webp",
    eyebrow: "Signature 01"
  },
  {
    dishId: "sr-103",
    mediaSrc: "/images/plates/shahi-paneer-combo.webp",
    eyebrow: "Signature 02"
  },
  {
    dishId: "sr-102",
    mediaSrc: "/images/plates/paneer-masala-combo.webp",
    eyebrow: "Signature 03"
  },
  {
    dishId: "sr-104",
    mediaSrc: "/images/plates/matar-paneer-combo.webp",
    eyebrow: "Signature 04"
  }
];

export function SignatureScrollStage({ menu }: SignatureScrollStageProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [floatIndex, setFloatIndex] = useState(0);

  const items = useMemo(() => {
    return SIGNATURE_SLOTS.map((slot) => {
      const dish = menu.find((m) => m.id === slot.dishId && m.available !== false);
      if (!dish) return null;
      return { dish, mediaSrc: slot.mediaSrc, eyebrow: slot.eyebrow };
    }).filter((x): x is { dish: MenuItem; mediaSrc: string; eyebrow: string } => x !== null);
  }, [menu]);

  useEffect(() => {
    if (items.length <= 1) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      setFloatIndex(clamped * (items.length - 1));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  const activeIdx = Math.min(items.length - 1, Math.max(0, Math.round(floatIndex)));
  const activeEntry = items[activeIdx];

  const scrollToSlot = (idx: number) => {
    const el = trackRef.current;
    if (!el || items.length <= 1) return;
    const trackTop = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: trackTop + (idx / (items.length - 1)) * scrollable,
      behavior: "smooth"
    });
  };

  return (
    <section
      className="sig-slide-desktop"
      aria-label="Signature Dishes Showcase"
    >
      <div className="sig-slide-track" ref={trackRef}>
        <div className="sig-slide-sticky">
          <div className="container sig-slide-grid">
            {/* Left: Pure Transparent Floating Spinning Plates + Rising Steam (Dhuva) */}
            <div className="sig-media-deck">
              <div className="sig-plate-glow" aria-hidden="true" />
              {items.map((entry, idx) => {
                const delta = idx - floatIndex;
                const clampedDelta = Math.max(-1.25, Math.min(1.25, delta));
                const translateX = clampedDelta * 105;
                const scrollSpin = clampedDelta * 55;
                const scale = 1 - Math.min(0.18, Math.abs(clampedDelta) * 0.18);
                const opacity = Math.max(0, 1 - Math.abs(clampedDelta) * 1.15);

                return (
                  <div
                    key={entry.dish.id}
                    className="sig-media-card sig-plate-only"
                    style={{
                      transform: `translate3d(${translateX}%, 0, 0) rotate(${scrollSpin}deg) scale(${scale})`,
                      opacity,
                      zIndex: items.length - Math.round(Math.abs(delta) * 10),
                      pointerEvents: Math.abs(delta) < 0.4 ? "auto" : "none"
                    }}
                  >
                    <div className="sig-plate-spin">
                      <img
                        src={entry.mediaSrc}
                        alt={entry.dish.name}
                        className="sig-plate-img"
                      />
                    </div>
                  </div>
                );
              })}

              {/* Rising Culinary Steam / Dhuva Wisps */}
              <div className="sig-steam-layer" aria-hidden="true">
                <span className="sig-steam-wisp" />
                <span className="sig-steam-wisp" />
                <span className="sig-steam-wisp" />
                <span className="sig-steam-wisp" />
                <span className="sig-steam-wisp" />
                <span className="sig-steam-wisp" />
              </div>
            </div>

            {/* Right: Matching Dish Details */}
            <div className="sig-story-col">
              <div className="eyebrow">
                {activeEntry.eyebrow} • 0{activeIdx + 1} / 0{items.length}
              </div>
              <h2 className="section-title" style={{ marginBottom: "0.75rem" }}>
                {activeEntry.dish.name.split(" - ")[0]}
              </h2>
              <p className="sig-story-desc">{activeEntry.dish.description}</p>

              <div className="sig-story-meta">
                <span className="veg-mark" aria-hidden="true" />
                <span>{activeEntry.dish.category}</span>
                <strong>{formatINR(activeEntry.dish.price)}</strong>
              </div>

              <div className="sig-slot-pills">
                {items.map((entry, idx) => (
                  <button
                    key={entry.dish.id}
                    type="button"
                    className={`sig-slot-btn ${idx === activeIdx ? "active" : ""}`}
                    onClick={() => scrollToSlot(idx)}
                  >
                    0{idx + 1} · {entry.dish.name.split(" - ")[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
