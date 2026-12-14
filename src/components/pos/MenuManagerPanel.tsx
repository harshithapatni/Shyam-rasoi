"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { IMAGE_PRESETS } from "@/data/defaults";
import { syamStorage } from "@/lib/storage";
import type { MenuItem } from "@/types/restaurant";

interface MenuManagerPanelProps {
  categories: string[];
  menu: MenuItem[];
  onAddDish: (dish: Omit<MenuItem, "id">) => void;
  onUpdateDish: (id: string, patch: Partial<MenuItem>) => void;
  onDeleteDish: (id: string) => void;
  onResetAll: () => void;
  onImported: () => void;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function MenuManagerPanel({
  categories,
  menu,
  onAddDish,
  onUpdateDish,
  onDeleteDish,
  onResetAll,
  onImported
}: MenuManagerPanelProps) {
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(categories[0] || "Main Course");
  const [price, setPrice] = useState("249");
  const [description, setDescription] = useState("");
  const [presetImg, setPresetImg] = useState(IMAGE_PRESETS[0].src);
  const [customImg, setCustomImg] = useState("");
  const [bestseller, setBestseller] = useState(false);
  const [jainAvailable, setJainAvailable] = useState(false);
  const [available, setAvailable] = useState(true);

  const resetForm = () => {
    setEditId(null);
    setName("");
    setCategory(categories[0] || "Main Course");
    setPrice("249");
    setDescription("");
    setPresetImg(IMAGE_PRESETS[0].src);
    setCustomImg("");
    setBestseller(false);
    setJainAvailable(false);
    setAvailable(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: Omit<MenuItem, "id"> = {
      name: name.trim(),
      category,
      price: Math.max(1, Number(price) || 1),
      description: description.trim(),
      image: customImg.trim() || presetImg,
      bestseller,
      jainAvailable,
      available
    };
    if (!payload.name) return;
    if (editId) onUpdateDish(editId, payload);
    else onAddDish(payload);
    resetForm();
  };

  const handleEdit = (dish: MenuItem) => {
    setEditId(dish.id);
    setName(dish.name);
    setCategory(dish.category);
    setPrice(String(dish.price));
    setDescription(dish.description);
    setCustomImg(dish.image);
    setBestseller(dish.bestseller);
    setJainAvailable(dish.jainAvailable);
    setAvailable(dish.available !== false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      setCustomImg(dataUrl);
    } catch {
      window.alert("Could not process that image file.");
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(syamStorage.exportBundle(), null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "syam-rasoi-menu-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        syamStorage.importBundle(JSON.parse(String(reader.result)));
        onImported();
        window.alert("Menu & settings imported successfully!");
      } catch {
        window.alert("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="manager-grid">
      <div className="pos-card">
        <div className="pos-card-title">
          <span>{editId ? "Edit Dish" : "Add New Dish"}</span>
          {editId && (
            <button type="button" className="btn btn-sm btn-outline" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="dishName">Dish Name</label>
            <input
              id="dishName"
              type="text"
              className="pos-input"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shahi Paneer"
            />
          </div>

          <div className="meta-grid">
            <div className="field">
              <label htmlFor="dishCategory">Category</label>
              <select
                id="dishCategory"
                className="pos-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="dishPrice">Price (₹)</label>
              <input
                id="dishPrice"
                type="number"
                className="pos-input"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="dishDesc">Description</label>
            <textarea
              id="dishDesc"
              className="pos-textarea"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short appetizing description..."
            />
          </div>

          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="dishPresetImg">Photo Preset</label>
            <select
              id="dishPresetImg"
              className="pos-select"
              value={presetImg}
              onChange={(e) => setPresetImg(e.target.value)}
            >
              {IMAGE_PRESETS.map((p) => (
                <option key={p.src} value={p.src}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="dishCustomImg">Or Custom Photo URL / Upload</label>
            <input
              id="dishCustomImg"
              type="text"
              className="pos-input"
              value={customImg}
              onChange={(e) => setCustomImg(e.target.value)}
              placeholder="/images/..."
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              style={{ marginTop: "0.4rem", fontSize: "0.8rem" }}
            />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", margin: "0.75rem 0" }}>
            <label style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <input
                type="checkbox"
                checked={bestseller}
                onChange={(e) => setBestseller(e.target.checked)}
              />
              Bestseller
            </label>
            <label style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <input
                type="checkbox"
                checked={jainAvailable}
                onChange={(e) => setJainAvailable(e.target.checked)}
              />
              Jain Option
            </label>
            <label style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              Available
            </label>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            {editId ? "Update Dish" : "Add Dish to Menu"}
          </button>
        </form>
      </div>

      <div className="pos-card">
        <div className="pos-card-title">
          <span>All Menu Dishes ({menu.length})</span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            <button type="button" className="btn btn-sm btn-outline" onClick={handleExport}>
              Export JSON
            </button>
            <label className="btn btn-sm btn-outline" style={{ margin: 0, cursor: "pointer" }}>
              Import JSON
              <input type="file" accept="application/json" hidden onChange={handleImport} />
            </label>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={() => {
                if (window.confirm("Reset menu and restaurant settings back to defaults?")) {
                  onResetAll();
                }
              }}
            >
              Reset Defaults
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="pos-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Dish</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {menu.map((d) => (
                <tr key={d.id}>
                  <td>
                    <img
                      className="thumb-sm"
                      src={d.image || "/images/hero-thali.jpg"}
                      alt={d.name}
                    />
                  </td>
                  <td>
                    <strong>{d.name}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)", maxWidth: "240px" }}>
                      {d.description}
                    </div>
                  </td>
                  <td>{d.category}</td>
                  <td>
                    <input
                      type="number"
                      className="pos-input"
                      style={{ width: "84px" }}
                      value={d.price}
                      min={1}
                      onChange={(e) =>
                        onUpdateDish(d.id, { price: Math.max(1, Number(e.target.value) || 1) })
                      }
                    />
                  </td>
                  <td>
                    <label style={{ fontSize: "0.78rem", display: "block" }}>
                      <input
                        type="checkbox"
                        checked={d.bestseller}
                        onChange={(e) => onUpdateDish(d.id, { bestseller: e.target.checked })}
                      />{" "}
                      Bestseller
                    </label>
                    <label style={{ fontSize: "0.78rem", display: "block" }}>
                      <input
                        type="checkbox"
                        checked={d.available !== false}
                        onChange={(e) => onUpdateDish(d.id, { available: e.target.checked })}
                      />{" "}
                      In Stock
                    </label>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.35rem" }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline"
                        onClick={() => handleEdit(d)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          if (window.confirm(`Remove "${d.name}" from menu?`)) onDeleteDish(d.id);
                        }}
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
