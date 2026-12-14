# Syam Rasoi — Next.js Restaurant Website & POS Ordering System

Built with **Next.js 15 (App Router + TypeScript)** and configured for **static export** (`output: "export"`), keeping the site fast, reliable under traffic, and deployable free with automatic HTTPS and a custom domain.

## Routes & Modules

- `/` ([src/app/page.tsx](src/app/page.tsx), [src/components/CustomerWebsite.tsx](src/components/CustomerWebsite.tsx)) — Customer website:
  - Hero moving food reel (Ken Burns slow zoom + CSS steam wisps + rotating `100% Pure Veg` badge, zero heavy video files).
  - Guest Bestsellers, filterable & searchable Category Menu, Offers & Copyable Coupons, Gallery Lightbox, Direct **Zomato** & **Swiggy** order links, and `?table=N` QR menu welcome.
- `/pos` ([src/app/pos/page.tsx](src/app/pos/page.tsx), [src/components/pos/PosWorkspace.tsx](src/components/pos/PosWorkspace.tsx)) — Staff POS & Manager:
  - **KOT & Billing**: Dine-In/Takeaway, Table No., Waiter & Customer Name, Kitchen Notes, Coupon/Discount, CGST + SGST calculation, **KOT Print (no prices)**, and **Customer GST Bill Print**.
  - **Menu Manager**: Add/Edit/Delete dishes, inline price & stock updates, photo upload/presets, JSON export/import.
  - **Table QR Cards**: Print ISO-standard Table `1–N` QR tent cards (`qrcode`).
  - **Settings**: Update Zomato/Swiggy URLs, GSTIN, GST %, FSSAI, Address, and Domain.

## Commands

```bash
npm run dev        # Start local dev server
npm run typecheck  # Strict TypeScript check (tsc --noEmit)
npm test           # Run unit tests (billing, GST, URL safety, QR generation)
npm run build      # Build production static bundle into ./out
```

## Free Hosting & Custom Domain (HTTPS)

Deploy directly on **Vercel**, **Cloudflare Pages**, or **Netlify**:
- Connect your GitHub repository (or upload the generated `out/` folder from `npm run build`).
- Add your custom domain (e.g. `syamrasoi.in`) in the hosting dashboard — SSL/HTTPS is provisioned automatically for free.
