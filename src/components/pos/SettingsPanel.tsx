"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { RestaurantSettings } from "@/types/restaurant";

interface SettingsPanelProps {
  settings: RestaurantSettings;
  onSave: (next: RestaurantSettings) => void;
}

export function SettingsPanel({ settings, onSave }: SettingsPanelProps) {
  const [form, setForm] = useState<RestaurantSettings>(settings);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      gstPercent: Math.max(0, Math.min(28, Number(form.gstPercent) || 0))
    });
    setSavedMsg("Saved! Live website & GST bills updated.");
    window.setTimeout(() => setSavedMsg(""), 2600);
  };

  return (
    <div className="pos-card" style={{ maxWidth: "760px" }}>
      <div className="pos-card-title">
        <span>Restaurant Details, Zomato/Swiggy Links &amp; GST</span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="meta-grid">
          <div className="field">
            <label htmlFor="setName">Restaurant Name</label>
            <input
              id="setName"
              type="text"
              className="pos-input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setTagline">Pure Veg Tagline</label>
            <input
              id="setTagline"
              type="text"
              className="pos-input"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setZomato">Zomato Direct Ordering URL</label>
            <input
              id="setZomato"
              type="url"
              className="pos-input"
              value={form.zomatoUrl}
              onChange={(e) => setForm({ ...form, zomatoUrl: e.target.value })}
              placeholder="https://www.zomato.com/..."
            />
          </div>
          <div className="field">
            <label htmlFor="setSwiggy">Swiggy Direct Ordering URL</label>
            <input
              id="setSwiggy"
              type="url"
              className="pos-input"
              value={form.swiggyUrl}
              onChange={(e) => setForm({ ...form, swiggyUrl: e.target.value })}
              placeholder="https://www.swiggy.com/..."
            />
          </div>
          <div className="field">
            <label htmlFor="setInstagram">Instagram Profile URL</label>
            <input
              id="setInstagram"
              type="url"
              className="pos-input"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://www.instagram.com/..."
            />
          </div>
          <div className="field">
            <label htmlFor="setLogo">Website Logo Path / URL</label>
            <input
              id="setLogo"
              type="text"
              className="pos-input"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="/images/logo.jpg"
            />
          </div>
          <div className="field">
            <label htmlFor="setPhone">Phone Number</label>
            <input
              id="setPhone"
              type="text"
              className="pos-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setHours">Opening Hours</label>
            <input
              id="setHours"
              type="text"
              className="pos-input"
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setGst">GST % (Split equally CGST + SGST)</label>
            <input
              id="setGst"
              type="number"
              className="pos-input"
              min={0}
              max={28}
              step={0.5}
              value={form.gstPercent}
              onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) || 0 })}
            />
          </div>
          <div className="field">
            <label htmlFor="setGstin">GSTIN</label>
            <input
              id="setGstin"
              type="text"
              className="pos-input"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setFssai">FSSAI License No.</label>
            <input
              id="setFssai"
              type="text"
              className="pos-input"
              value={form.fssai}
              onChange={(e) => setForm({ ...form, fssai: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="setDomain">Website Domain Name</label>
            <input
              id="setDomain"
              type="text"
              className="pos-input"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
            />
          </div>
        </div>

        <div className="field" style={{ marginBottom: "0.85rem" }}>
          <label htmlFor="setHeroVideo">Hero Header Video Path / URL (e.g. /videos/hero.mp4)</label>
          <input
            id="setHeroVideo"
            type="text"
            className="pos-input"
            value={form.heroVideoUrl}
            onChange={(e) => setForm({ ...form, heroVideoUrl: e.target.value })}
            placeholder="/videos/hero.mp4"
          />
        </div>

        <div className="field" style={{ marginBottom: "1rem" }}>
          <label htmlFor="setAddress">Restaurant Address</label>
          <input
            id="setAddress"
            type="text"
            className="pos-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Save Settings
        </button>
        {savedMsg && (
          <span
            style={{
              marginLeft: "0.75rem",
              color: "var(--veg)",
              fontWeight: 700,
              fontSize: "0.86rem"
            }}
          >
            {savedMsg}
          </span>
        )}
      </form>
    </div>
  );
}
