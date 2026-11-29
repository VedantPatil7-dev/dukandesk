<div align="center">

# 📱 DukanDesk
### Operating System for Gadget Repair Counters & Workbenches

**Transforming local electronics repair stores from distrusted counters into data-driven, customer-first service hubs.**

[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-6.4-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

</div>

---

> [!WARNING]
> ### 🚧 IMPORTANT NOTICE: ACTIVE DEVELOPMENT & PROTOTYPE PHASE
> **DukanDesk is currently under heavy active engineering and field prototyping.**
> * The codebase is evolving rapidly as we run bench trials across Tier-1, Tier-2, and Tier-3 gadget repair counters in India.
> * Features such as the multi-tenant database schema, dynamic NPCI UPI intent generators, WhatsApp deep-link dispatchers, and frosted White Glass interfaces are fully operational in this repository.
> * **Production Note:** Do not expose unauthenticated public endpoints in production without configuring environment-specific session auth (`NEXTAUTH_SECRET`) and production object storage (AWS S3 or Cloudinary for intake photos).
> * Contributions, issue reports, and feedback from hardware repair technicians, shop owners, and developers are warmly welcomed!

---

## 📖 Table of Contents
- [Executive Summary](#-executive-summary)
- [The Two-Sided Ground Reality Problem](#-the-two-sided-ground-reality-problem)
- [Key Features](#-key-features)
  - [1. Visual Identity (The "White Glass" Aesthetic)](#1-visual-identity-the-white-glass-aesthetic)
  - [2. The 60-Second & 15-Second Counter Intake](#2-the-60-second--15-second-counter-intake)
  - [3. The Technician Workbench Experience](#3-the-technician-workbench-experience)
  - [4. The Customer Trust Protocol](#4-the-customer-trust-protocol)
  - [5. Instant UPI Checkout & Shop Ledger](#5-instant-upi-checkout--shop-ledger)
- [System Architecture](#-system-architecture)
- [Database Schema (Prisma)](#-database-schema-prisma)
- [Getting Started](#-getting-started)
- [Roadmap](#-roadmap)
- [Author & Credits](#-author--credits)

---

## 🎯 Executive Summary

In unorganized electronics repair markets (smartphones, laptops, tablets), transactions are plagued by a severe **trust deficit**:
* **Customers** fear their original parts (screens, batteries, cameras) will be secretly swapped with cheap counterfeits, or that minor faults will be exaggerated.
* **Shop Owners & Technicians** suffer from lost paper slips, explanation fatigue, false intake damage claims (*"This corner wasn't broken when I gave it to you!"*), and unrecorded supplier credit (*Udhari*).

**DukanDesk** solves both sides of this counter friction through a lightweight, tap-first terminal that replaces messy paper job cards with:
1. **Timestamped Intake Photo Proof** & 3x3 pattern lock capture.
2. **58mm Thermal Device Stickers** to prevent opened motherboard mix-ups.
3. **Zero-Cost WhatsApp Deep-Link Sync** (`wa.me` intent protocol).
4. **Transparent Part Breakdown** (OEM Original vs. First Copy vs. Chipset Repair).
5. **Dynamic NPCI UPI QR Codes** with exact amounts pre-filled for 3-second counter checkouts.

---

## ⚡ The Two-Sided Ground Reality Problem

```
       CUSTOMER PAIN POINTS                         SHOP OWNER PAIN POINTS
┌─────────────────────────────────────┐      ┌─────────────────────────────────────┐
│ 🔴 Fear of Part Swapping            │      │ 🔴 Explanation Fatigue              │
│    Worry genuine parts are stolen   │      │    Repeating technical jargon daily │
├─────────────────────────────────────┤      ├─────────────────────────────────────┤
│ 🔴 Opaque Jargon & Price Swings     │      │ 🔴 False Customer Claims            │
│    Zero clarity on why ICs fail     │      │    Absorbing blame for past damage  │
├─────────────────────────────────────┤      ├─────────────────────────────────────┤
│ 🔴 Lost Paper Slips                 │      │ 🔴 Blind Financials & Udhari        │
│    No proof of repair or warranty   │      │    No cash vs. UPI ledger clarity   │
└─────────────────────────────────────┘      └─────────────────────────────────────┘
```

---

## 🚀 Key Features

### 1. Visual Identity (The "White Glass" Aesthetic)
* **High-Contrast Frosted Glassmorphism:** Built with frosted white glass panels (`glass-panel`, `glass-card`) layered over high-contrast slate typography (`#0f172a`). Remains effortlessly readable under harsh counter tube-lights and dusty bench conditions.
* **Traffic-Light Status Glows:** Universally understood color coding across all tickets:
  * 🟡 **Yellow / Amber Glow:** Diagnosing & Estimates Pending
  * 🔵 **Blue / Sky Glow:** On Workbench (In Active Repair)
  * 🟢 **Green / Emerald Glow:** Repaired, Tested & Ready for Pickup

### 2. The 60-Second & 15-Second Counter Intake
* **Tap-First UI:** Large toggle chips for Brand, Model, and Condition checks (*Front Glass Broken*, *Touch Responding*, *Charging Port OK*, *Body Scratches*).
* **⚡ 15-Second Rush Hour Mode:** Designed for peak evening footfall (6:00 PM – 9:00 PM)—captures phone number and creates a draft token in 15 seconds.
* **Interactive 3x3 Pattern Lock & PIN Drawer:** SVG-based interactive pattern drawer so technicians can unlock and test devices without scribbling patterns on sticky tape.
* **Dead-on-Arrival Legal Shield:** 1-tap waiver that automatically attaches a polite disclaimer on WhatsApp: *"Device received in non-powering state. Motherboard integrity subject to opening inspection."*
* **SIM / SD Accessories Handover Checkbox:** Prevents panicked calls over missing SIM trays or SD cards.

### 3. The Technician Workbench Experience
* **Karigar Diagnosis & Part Options Builder:** Technicians can write technical notes and configure 2–3 transparent estimate tiers for the customer:
  * **Option 1: OEM Original Grade** (100% Color & Touch Accuracy | 180 Days Full Warranty)
  * **Option 2: First Copy / Grade A** (80% Brightness & Refresh | 30 Days Testing Window)
  * **Option 3: Chipset / IC Micro-Soldering** (Board-Level Fix | Saves Motherboard)
* **Real-Time Customer Selection Alert:** The moment the customer approves an option on their phone, the workbench card flashes green:
  > **`⚡ Customer Chose: OEM Original Grade (₹3,400) - Approved to Fit!`**
* **Frictionless Camera Logging:** Tap-friendly camera dropzone (`capture="environment"`) that launches the phone/tablet camera with broken device in hand.
* **Role-Based Margin Masking:** Technicians can only see job tickets and diagnosis tools; owner cost prices, supplier margins, and daily drawer revenue are strictly masked.

### 4. The Customer Trust Protocol
* **Mobile-First, Zero-Login Tracker (`/track/:token`):** Customers open a signed web link directly from WhatsApp—no app downloads, no passwords.
* **Vertical Food-Delivery Style Journey Timeline:** 
  1. *Counter Intake & Damage Proof Photos*
  2. *Microscope Diagnosis Findings*
  3. *Customer Part Selection & Authorization*
  4. *Bench Testing & Quality Pass*
* **Digital Warranty Passbook:** Paperless warranty registered against the phone number and serial ID.

### 5. Instant UPI Checkout & Shop Ledger
* **Dynamic Amount NPCI UPI QR:** Embeds the exact bill amount and Job ID directly into the QR code:
  `upi://pay?pa=shopvpa@okaxis&pn=SaiMobiles&am=3400&tn=DD-26-8902`
* **Dual Billing Engine:** 1-Click switch between a **Simple Cash Memo** and a **GST Tax Invoice** (with automated 9% CGST + 9% SGST and HSN/SAC splits).
* **Wholesale Supplier Credit ("Udhari") Tracker:** Logs parts spot-sourced from wholesale market runners (*e.g., Raju Bhai Screen Wholesale*) and tracks weekly payables.

---

## 🏗️ System Architecture

```
[Customer Mobile Tracker]        [Shop Counter Terminal]        [Shop Owner Back-Office]
  • Zero-Login Mobile Web          • Fast Tap Intake (<60s)       • Revenue / UPI / Cash
  • Choice Architecture Approval   • 3x3 Pattern Lock Drawer      • Supplier Udhari Ledger
  • Paperless Warranty Passbook    • 1-Click WhatsApp Deep-Link   • GST & Margin Reports
          │                                  │                              │
          └──────────────────────────┬───────┴──────────────────────────────┘
                                     │ HTTPS (Next.js 16 / React 19 + Tailwind v4)
                                     ▼
        ┌─────────────────────────────────────────────────────────────┐
        │                     APPLICATION SERVICES                    │
        │  • Job Lifecycle State Machine (INTAKE → DELIVERED)         │
        │  • Role-Based Security Middleware (Owner vs. Karigar)       │
        │  • WhatsApp Deep-Link Builder (`wa.me` Protocol)            │
        │  • Dynamic NPCI UPI QR Engine (GPay/PhonePe/Paytm pre-fill) │
        │  • 58mm / 80mm Thermal Slip & Sticker Formatter             │
        └──────────────┬──────────────────────────────┬───────────────┘
                       │                              │
                       ▼                              ▼
        ┌────────────────────────────┐  ┌─────────────────────────────┐
        │     RELATIONAL STORAGE     │  │       MEDIA & ASSETS        │
        │   PostgreSQL / SQLite      │  │ In-browser canvas downscale │
        │   (Prisma ORM - Multi-Shop)│  │ Timestamped damage photos   │
        └────────────────────────────┘  └─────────────────────────────┘
```

---

## 🗄️ Database Schema (Prisma)

The application uses Prisma ORM with strict multi-tenant row scoping (`shopId` foreign keys):

* **`Shop`**: Tenant records, GSTIN, UPI VPA address, and Google Review deep links.
* **`User`**: Staff accounts with role-based auth (`OWNER` vs `TECHNICIAN`) and 4-digit fast counter PINs.
* **`Customer`**: Client records indexed by mobile number for instant repeat visit lookup.
* **`Supplier`**: Wholesale market runner accounts tracking pending credit balance (*Udhari*).
* **`InventoryItem`**: In-stock drawer inventory with automatic decrement on delivery.
* **`JobSheet`**: Central state machine tracking brand, model, checklist JSON, intake photos, pattern code, PIN, customer choice alerts, and secure tracking tokens.
* **`JobItem`**: Replaced parts and service items with warranty coverage, cost prices, and RMA status.
* **`Invoice`**: Formal GST tax invoices or minimal cash memos with Cash/UPI payment split records.

---

## 💻 Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) v18.0.0 or higher
* npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/VedantPatil7-dev/dukandesk.git
cd dukandesk
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Initialize Database & Seed Sample Counter Data
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Run the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

* **Counter Terminal:** `http://localhost:3000`
* **Live Customer Health Passbook:** `http://localhost:3000/track/dd-8902-token`
* **Customer Part Selection View:** `http://localhost:3000/track/dd-8903-token`

---

## 🗺️ Roadmap

- [x] High-contrast Frosted White Glass design system
- [x] 60-Second Counter Terminal & 15-Second Rush Hour Intake
- [x] 3x3 Pattern Lock visual drawer & numeric PIN capture
- [x] 58mm / 80mm thermal device sticker & slip formatter
- [x] Mobile-first customer tracker with vertical diagnostic journey timeline
- [x] Multi-tier estimate choice architecture with real-time karigar alerts
- [x] Dynamic NPCI UPI QR code counter checkout
- [x] Wholesale runner supplier credit (*Udhari*) ledger
- [x] Role-based profit margin masking for technicians
- [ ] Multi-store branch switching for owners with multiple counters
- [ ] Offline-first IndexedDB cache for areas with unreliable internet
- [ ] Cloudinary / S3 direct authenticated presigned upload adapter
- [ ] Automated SMS fallback via DLT gateway when WhatsApp is unreachable

---

## 👨‍💻 Author & Credits

* **Architect & Developer:** Vedant Patil ([@VedantPatil7-dev](https://github.com/VedantPatil7-dev))
* **Email:** vedantpatil7608@gmail.com
* **Project Status:** Under Active Development 🚀
