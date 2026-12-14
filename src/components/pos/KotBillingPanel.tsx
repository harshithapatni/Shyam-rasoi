"use client";

import { useMemo, useState } from "react";
import { calculateOrderTotals, formatINR } from "@/lib/billing";
import { syamStorage } from "@/lib/storage";
import type {
  MenuItem,
  Offer,
  OrderLineItem,
  OrderRecord,
  OrderType,
  RestaurantSettings
} from "@/types/restaurant";
import { PrintTicketModal, type PrintMode } from "./PrintTicketModal";

interface KotBillingPanelProps {
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
  orders: OrderRecord[];
  onSaveOrder: (order: OrderRecord) => void;
  onClearOrders: () => void;
}

export function KotBillingPanel({
  settings,
  categories,
  menu,
  offers,
  orders,
  onSaveOrder,
  onClearOrders
}: KotBillingPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("Dine-In");
  const [tableNo, setTableNo] = useState("1");
  const [waiterName, setWaiterName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [manualDiscount, setManualDiscount] = useState(0);
  const [cart, setCart] = useState<OrderLineItem[]>([]);
  const [preview, setPreview] = useState<{ mode: PrintMode; order: OrderRecord } | null>(null);

  const visibleMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((d) => {
      if (d.available === false) return false;
      if (selectedCategory !== "All" && d.category !== selectedCategory) return false;
      if (q && !`${d.name} ${d.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menu, selectedCategory, search]);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: cart,
        gstPercent: settings.gstPercent,
        couponCode,
        offers,
        manualDiscountPercent: manualDiscount
      }),
    [cart, settings.gstPercent, couponCode, offers, manualDiscount]
  );

  const addToCart = (dish: MenuItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === dish.id);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { id: dish.id, name: dish.name, price: Number(dish.price), qty: 1 }];
    });
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const resetOrder = () => {
    setCart([]);
    setNotes("");
    setCustomerName("");
    setCouponCode("");
    setManualDiscount(0);
  };

  const handleCreateTicket = (mode: PrintMode) => {
    if (!cart.length) {
      window.alert("Please add at least one dish first.");
      return;
    }
    const nums = syamStorage.nextOrderNumbers();
    const record: OrderRecord = {
      id: Date.now().toString(36),
      kotNo: nums.kotNo,
      billNo: nums.billNo,
      createdAt: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      }),
      orderType,
      tableNo: orderType === "Dine-In" ? tableNo : "Takeaway",
      waiterName: waiterName.trim() || "Staff",
      customerName: customerName.trim() || "Walk-in Guest",
      notes: notes.trim(),
      items: cart.map((c) => ({ ...c })),
      totals
    };
    onSaveOrder(record);
    setPreview({ mode, order: record });
  };

  const halfGst = (totals.gstRate / 2).toFixed(1).replace(/\.0$/, "");

  return (
    <>
      <div className="pos-grid">
        {/* Dish Picker */}
        <div className="pos-card">
          <div className="pos-card-title">
            <span>Select Dishes</span>
            <input
              type="search"
              className="pos-input"
              style={{ maxWidth: "220px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish..."
            />
          </div>
          <div className="pos-pill-row">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                className={`pos-pill ${selectedCategory === c ? "active" : ""}`}
                onClick={() => setSelectedCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="pos-menu-grid">
            {visibleMenu.map((dish) => (
              <div key={dish.id} className="pos-dish-tile">
                <img src={dish.image || "/images/hero-thali.jpg"} alt={dish.name} />
                <div className="pos-dish-info">
                  <div className="pos-dish-name">{dish.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                    {dish.category}
                  </div>
                  <div className="pos-dish-bottom">
                    <strong>{formatINR(dish.price)}</strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => addToCart(dish)}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Ticket */}
        <div className="pos-card">
          <div className="pos-card-title">
            <span>Current Order Ticket</span>
            <button type="button" className="btn btn-sm btn-outline" onClick={resetOrder}>
              New Order
            </button>
          </div>

          <div className="meta-grid">
            <div className="field">
              <label>Order Type</label>
              <div className="segmented">
                {(["Dine-In", "Takeaway"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={orderType === t ? "active" : ""}
                    onClick={() => setOrderType(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            {orderType === "Dine-In" && (
              <div className="field">
                <label htmlFor="tableNo">Table Number</label>
                <select
                  id="tableNo"
                  className="pos-select"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                >
                  {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((n) => (
                    <option key={n} value={n}>
                      Table {n}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="field">
              <label htmlFor="waiterName">Waiter Name</label>
              <input
                id="waiterName"
                type="text"
                className="pos-input"
                value={waiterName}
                onChange={(e) => setWaiterName(e.target.value)}
                placeholder="e.g. Ramesh"
              />
            </div>
            <div className="field">
              <label htmlFor="customerName">Customer Name</label>
              <input
                id="customerName"
                type="text"
                className="pos-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Guest / Walk-in"
              />
            </div>
          </div>

          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="kitchenNotes">Kitchen Notes (Jain / Spice Level)</label>
            <input
              id="kitchenNotes"
              type="text"
              className="pos-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Jain preparation, less spicy"
            />
          </div>

          <div className="cart-list">
            {cart.length === 0 ? (
              <p style={{ color: "var(--ink-muted)", fontSize: "0.86rem", padding: "0.9rem 0", margin: 0 }}>
                Tap dishes on the left to add them to this order.
              </p>
            ) : (
              cart.map((item, idx) => (
                <div key={item.id} className="cart-row">
                  <div>
                    <strong>{item.name}</strong>
                    <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                      {formatINR(item.price)} each
                    </div>
                  </div>
                  <div className="qty-box">
                    <button type="button" onClick={() => updateQty(idx, -1)} aria-label="Decrease">
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button type="button" onClick={() => updateQty(idx, 1)} aria-label="Increase">
                      +
                    </button>
                  </div>
                  <strong style={{ minWidth: "58px", textAlign: "right" }}>
                    {formatINR(item.price * item.qty)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => updateQty(idx, -item.qty)}
                    title="Remove item"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="meta-grid" style={{ marginBottom: "0.65rem" }}>
            <div className="field">
              <label htmlFor="couponSelect">Apply Offer / Coupon</label>
              <select
                id="couponSelect"
                className="pos-select"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              >
                <option value="">No Coupon</option>
                {offers.map((o) => (
                  <option key={o.id} value={o.code}>
                    {o.code} — {o.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="manualDiscount">Extra Discount (%)</label>
              <input
                id="manualDiscount"
                type="number"
                className="pos-input"
                min={0}
                max={50}
                value={manualDiscount}
                onChange={(e) => setManualDiscount(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="totals-box">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="totals-row" style={{ color: "var(--veg)" }}>
                <span>Discount</span>
                <span>- {formatINR(totals.discount)}</span>
              </div>
            )}
            <div className="totals-row">
              <span>CGST ({halfGst}%)</span>
              <span>{formatINR(totals.cgst)}</span>
            </div>
            <div className="totals-row">
              <span>SGST ({halfGst}%)</span>
              <span>{formatINR(totals.sgst)}</span>
            </div>
            <div className="totals-row totals-grand">
              <span>Grand Total</span>
              <span>{formatINR(totals.grandTotal)}</span>
            </div>
          </div>

          <div className="pos-actions">
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => handleCreateTicket("kot")}
            >
              Print KOT (Kitchen)
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleCreateTicket("bill")}
            >
              Print GST Bill
            </button>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="pos-card" style={{ marginTop: "1.25rem" }}>
        <div className="pos-card-title">
          <span>Recent KOT &amp; Bills (Browser History)</span>
          <button
            type="button"
            className="btn btn-sm btn-outline"
            onClick={() => {
              if (window.confirm("Clear recent KOT & Bill history?")) onClearOrders();
            }}
          >
            Clear History
          </button>
        </div>
        <div className="table-wrap">
          <table className="pos-table">
            <thead>
              <tr>
                <th>Bill / KOT #</th>
                <th>Time</th>
                <th>Type &amp; Table</th>
                <th>Waiter / Customer</th>
                <th>Items</th>
                <th>Grand Total</th>
                <th>Reprint</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ color: "var(--ink-muted)" }}>
                    No KOT or Bills generated yet in this browser.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.billNo}</strong>
                      <br />
                      <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                        {o.kotNo}
                      </span>
                    </td>
                    <td>{o.createdAt}</td>
                    <td>
                      {o.orderType} {o.orderType === "Dine-In" ? `(T-${o.tableNo})` : ""}
                    </td>
                    <td>
                      {o.waiterName} / {o.customerName}
                    </td>
                    <td>{o.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</td>
                    <td>
                      <strong>{formatINR(o.totals.grandTotal)}</strong>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.35rem" }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => setPreview({ mode: "kot", order: o })}
                        >
                          KOT
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline"
                          onClick={() => setPreview({ mode: "bill", order: o })}
                        >
                          Bill
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {preview && (
        <PrintTicketModal
          mode={preview.mode}
          order={preview.order}
          settings={settings}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
