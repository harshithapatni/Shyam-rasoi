import assert from "node:assert/strict";
import test from "node:test";
import QRCode from "qrcode";
import { calculateOrderTotals, formatINR, safeExternalUrl } from "../src/lib/billing.ts";
import { groupMenuDishes } from "../src/lib/menuGrouping.ts";

const sampleOffers = [
  {
    id: "off-1",
    badge: "DINE-IN",
    title: "15% Off above 499",
    description: "Test offer",
    code: "SYAM15",
    discountPercent: 15,
    minOrder: 499
  },
  {
    id: "off-2",
    badge: "FLAT",
    title: "Flat 150 off above 999",
    description: "Flat discount",
    code: "FEAST150",
    discountFlat: 150,
    minOrder: 999
  }
];

test("calculates 5% GST split equally into CGST and SGST", () => {
  const res = calculateOrderTotals({
    items: [
      { id: "1", name: "Paneer Tikka", price: 200, qty: 2 },
      { id: "2", name: "Butter Naan", price: 50, qty: 2 }
    ],
    gstPercent: 5
  });
  assert.equal(res.subtotal, 500);
  assert.equal(res.discount, 0);
  assert.equal(res.cgst, 12.5);
  assert.equal(res.sgst, 12.5);
  assert.equal(res.grandTotal, 525);
});

test("applies coupon discount only when minimum order is met", () => {
  const belowMin = calculateOrderTotals({
    items: [{ id: "1", name: "Dal", price: 300, qty: 1 }],
    gstPercent: 5,
    couponCode: "SYAM15",
    offers: sampleOffers
  });
  assert.equal(belowMin.discount, 0);
  assert.equal(belowMin.couponCode, "");

  const aboveMin = calculateOrderTotals({
    items: [{ id: "1", name: "Thali", price: 600, qty: 1 }],
    gstPercent: 5,
    couponCode: "SYAM15",
    offers: sampleOffers
  });
  assert.equal(aboveMin.discount, 90);
  assert.equal(aboveMin.taxable, 510);
  assert.equal(aboveMin.cgst, 12.75);
  assert.equal(aboveMin.sgst, 12.75);
  assert.equal(aboveMin.grandTotal, 535.5);
});

test("sanitizes unsafe external URLs", () => {
  assert.equal(safeExternalUrl("javascript:alert(1)"), "https://www.zomato.com/");
  assert.equal(
    safeExternalUrl("https://www.swiggy.com/city/jaipur/syam-rasoi"),
    "https://www.swiggy.com/city/jaipur/syam-rasoi"
  );
});

test("formats INR currency cleanly", () => {
  assert.equal(formatINR(1250), "₹1,250");
});

test("generates valid SVG QR code for table menu URL", async () => {
  const svg = await QRCode.toString("https://syamrasoi.in/menu?table=4", { type: "svg" });
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("</svg>"));
});

test("groups Quarter, Half, and Full portions into one dish entry", () => {
  const grouped = groupMenuDishes([
    {
      id: "3",
      name: "Dal Makhani - Full",
      category: "Dal & Sabzi",
      price: 250,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "1",
      name: "Dal Makhani - Quarter",
      category: "Dal & Sabzi",
      price: 130,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "2",
      name: "Dal Makhani - Half",
      category: "Dal & Sabzi",
      price: 160,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "4",
      name: "Garlic Naan",
      category: "Breads & Rotis",
      price: 60,
      description: "Fresh naan",
      image: "/images/garlic-naan.jpg",
      bestseller: true,
      available: true,
      jainAvailable: false
    }
  ]);

  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].name, "Dal Makhani");
  assert.deepEqual(
    grouped[0].variants.map((v) => `${v.label}:${v.price}`),
    ["Quarter:130", "Half:160", "Full:250"]
  );
  assert.equal(grouped[1].name, "Garlic Naan");
  assert.equal(grouped[1].variants[0].price, 60);
});
