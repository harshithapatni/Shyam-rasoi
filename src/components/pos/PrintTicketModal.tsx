"use client";

import { useEffect } from "react";
import { formatINR } from "@/lib/billing";
import type { OrderRecord, RestaurantSettings } from "@/types/restaurant";

export type PrintMode = "kot" | "bill";

interface PrintTicketModalProps {
  mode: PrintMode;
  order: OrderRecord;
  settings: RestaurantSettings;
  onClose: () => void;
}

export function PrintTicketModal({
  mode,
  order,
  settings,
  onClose
}: PrintTicketModalProps) {
  useEffect(() => {
    const cleanup = () => document.body.classList.remove("printing-ticket");
    window.addEventListener("afterprint", cleanup);
    return () => {
      cleanup();
      window.removeEventListener("afterprint", cleanup);
    };
  }, []);

  const triggerPrint = () => {
    document.body.classList.add("printing-ticket");
    window.print();
  };

  const halfGst = (order.totals.gstRate / 2).toFixed(1).replace(/\.0$/, "");

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "kot" ? "Kitchen Order Ticket" : "Customer GST Bill"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div
          className="no-print"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.85rem"
          }}
        >
          <strong>
            {mode === "kot"
              ? `Kitchen Order Ticket — ${order.kotNo}`
              : `Customer GST Bill — ${order.billNo}`}
          </strong>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="button" className="btn btn-sm btn-primary" onClick={triggerPrint}>
              Print Now
            </button>
            <button type="button" className="btn btn-sm btn-outline" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {mode === "kot" ? (
          <div className="receipt-paper">
            <div className="receipt-center">
              <strong style={{ fontSize: "15px" }}>{settings.name}</strong>
              <br />
              <strong>*** KITCHEN ORDER TICKET (KOT) ***</strong>
            </div>
            <hr className="receipt-hr" />
            <div>
              <strong>KOT #:</strong> {order.kotNo}
            </div>
            <div>
              <strong>Date:</strong> {order.createdAt}
            </div>
            <div>
              <strong>Type:</strong> {order.orderType}{" "}
              {order.orderType === "Dine-In" ? `| Table ${order.tableNo}` : ""}
            </div>
            <div>
              <strong>Waiter:</strong> {order.waiterName}
            </div>
            <div>
              <strong>Guest:</strong> {order.customerName}
            </div>
            <hr className="receipt-hr" />
            <table className="receipt-table">
              <thead>
                <tr>
                  <th style={{ textAlign: "left" }}>ITEM</th>
                  <th className="receipt-right">QTY</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td className="receipt-right">
                      <strong>{it.qty}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {order.notes && (
              <>
                <hr className="receipt-hr" />
                <div>
                  <strong>KITCHEN NOTE:</strong> {order.notes}
                </div>
              </>
            )}
            <hr className="receipt-hr" />
            <div className="receipt-center">PURE VEG KITCHEN • NO PRICES ON KOT</div>
          </div>
        ) : (
          <div className="receipt-paper">
            <div className="receipt-center">
              <strong style={{ fontSize: "16px" }}>{settings.name}</strong>
              <br />
              <span>100% Pure Vegetarian Restaurant</span>
              <br />
              <span>{settings.address}</span>
              <br />
              <span>Ph: {settings.phone}</span>
              <br />
              <span>
                GSTIN: {settings.gstin} | FSSAI: {settings.fssai}
              </span>
            </div>
            <hr className="receipt-hr" />
            <div>
              <strong>TAX INVOICE</strong> ({order.billNo})
            </div>
            <div>
              <strong>Date:</strong> {order.createdAt}
            </div>
            <div>
              <strong>Order:</strong> {order.orderType}{" "}
              {order.orderType === "Dine-In" ? `| Table ${order.tableNo}` : ""}
            </div>
            <div>
              <strong>Customer:</strong> {order.customerName} | <strong>Waiter:</strong>{" "}
              {order.waiterName}
            </div>
            <hr className="receipt-hr" />
            <table className="receipt-table">
              <thead>
                <tr>
                  <th style={{ textAlign: "left" }}>ITEM</th>
                  <th className="receipt-right">QTY</th>
                  <th className="receipt-right">RATE</th>
                  <th className="receipt-right">AMT</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td>{it.name}</td>
                    <td className="receipt-right">{it.qty}</td>
                    <td className="receipt-right">{it.price}</td>
                    <td className="receipt-right">{(it.price * it.qty).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <hr className="receipt-hr" />
            <table className="receipt-table">
              <tbody>
                <tr>
                  <td>Subtotal</td>
                  <td className="receipt-right">{formatINR(order.totals.subtotal)}</td>
                </tr>
                {order.totals.discount > 0 && (
                  <tr>
                    <td>
                      Discount{" "}
                      {order.totals.couponCode ? `(${order.totals.couponCode})` : ""}
                    </td>
                    <td className="receipt-right">- {formatINR(order.totals.discount)}</td>
                  </tr>
                )}
                <tr>
                  <td>CGST @ {halfGst}%</td>
                  <td className="receipt-right">{formatINR(order.totals.cgst)}</td>
                </tr>
                <tr>
                  <td>SGST @ {halfGst}%</td>
                  <td className="receipt-right">{formatINR(order.totals.sgst)}</td>
                </tr>
                <tr>
                  <td>
                    <strong>GRAND TOTAL</strong>
                  </td>
                  <td className="receipt-right">
                    <strong>{formatINR(order.totals.grandTotal)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <hr className="receipt-hr" />
            <div className="receipt-center">
              Thank you for dining at {settings.name}!
              <br />
              Visit us online: {settings.domain}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
