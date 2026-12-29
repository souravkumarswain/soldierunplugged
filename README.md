# Soldier Unplugged Mentorship Programme

Official responsive web application and live content management system for **Soldier Unplugged Mentorship Programme** by **Col Rajeev Bharwan @ Mumma Sir** (Kaithali, Himachal Pradesh).

> *“Not just for SSB, but for holistic life training.”*

---

## Table of Contents

- [Overview](#overview)
- [Public Website Features](#public-website-features)
- [Admin Dashboard Features](#admin-dashboard-features)
- [Dynamic Brochure PDF Generator](#dynamic-brochure-pdf-generator)
- [Tech Stack](#tech-stack)
- [Firebase Data Model & Security](#firebase-data-model--security)
- [Design System](#design-system)
- [Project Structure](#project-structure)
- [Local Setup & Scripts](#local-setup--scripts)
- [Capacity & Running Cost Notes](#capacity--running-cost-notes)
- [Client Handover Guide](#client-handover-guide)

---

## Overview

This application turns the official 13-page mentorship brochure into a fast, mobile-friendly website powered by **React**, **Vite**, **Tailwind CSS**, and **Firebase (Firestore + Google Authentication)**. Visitors can browse the programme details, check upcoming batches, read live announcements, view and download batch photos, submit moderated reviews, calculate refund eligibility, download an up-to-date brochure PDF, and reach the team directly via WhatsApp with pre-filled enrollment details.

Authorized administrators can sign in via Google to manage text, photos, batches, notices, gallery uploads, reviews, and other admins—all in real time without editing code.

---

## Public Website Features

### Navigation & Utilities
- **Sticky Navigation Bar** with quick section jump links and a responsive mobile drawer.
- **Notice Board Bell Icon** with a subtle indicator dot when announcements are published, plus a Notice Board entry in the mobile menu.
- **Admin Button (Role-Gated)** — intentionally hidden from regular visitors and shown only after signing in with an authorized admin Google email.
- **Smooth Scrolling & Back-to-Top Button** plus a slim mobile bottom quick-action bar (`WhatsApp` + `Enroll`).
- **Full-Screen Lightbox Viewer** for zooming brochure images, gallery photos, and the UPI payment QR code (with download support).

### Landing Page Sections
1. **Hero & Interactive Batch Selector (`#home`)**
   - Programme branding, tagline, key portrait, and quick WhatsApp inquiry links.
   - Displays up to **3 soonest upcoming active batches** automatically (or a clean upcoming-dates announcement if all batches are cancelled/removed).
   - Selecting a batch updates the hero **Enroll** button, WhatsApp message, mobile action bar, and enrollment form selection together.
   - One-click **Download PDF** button generating a live brochure.
2. **Notice Board (`#notices`)**
   - Displays latest announcements with category badges (`Urgent`, `Batch Update`, `Event`, `Notice`), `Pinned` badge, formatted date, title, and multiline message.
   - Pinned notices stay at the top; newest notices follow.
   - Expandable **Show More** toggle when more than 4 notices exist.
3. **Vision & Leadership**
   - Message and portrait of Col Rajeev Bharwan @ Mumma Sir, emblem card, and compass quote card.
4. **Social Media & Proof**
   - Compact YouTube video feature, Instagram (`@col_bharwan_`), and YouTube channel links, plus featured alumni testimonial (Love & Kush · Batch 34).
5. **Who Can Join**
   - Programme eligibility details and visual highlights.
6. **Training Offerings & Methodology**
   - Core training dimensions, personal interactions, reflective sessions, real-life examples, and military real stories.
7. **Rules, Culture & Monk Family**
   - Programme discipline rules, crimson highlight banner, and the 18 Promises of the Monk Family.
8. **Batch Gallery (`#gallery`) & Full Gallery Page (`#/all-gallery`)**
   - Shows the **6 newest photos** on the main page with caption, batch label, message, full-screen preview, and one-click **Download**.
   - **Show More** opens a dedicated **All Gallery** page (`#/all-gallery`) with **Back** and **Home** navigation (plus browser Back button support).
   - Two-level lazy loading: native `loading="lazy"` on images and paginated Firestore cursor loading (`orderBy('createdAt', 'desc')`, 12 additional photos per scroll).
9. **Participant Reviews (`#reviews`)**
   - Displays admin-approved **1–5 star** participant reviews (newest first).
   - Authenticated users can submit a review with rating, optional batch label, and a **50–70 word** message.
   - Reviews enter a **pending** state and appear publicly only after admin approval; users can view the status of their own submitted reviews.
10. **Packing Checklist**
    - Structured residential checklist covering items candidates should bring.
11. **Enrollment & Registration (`#enroll`)**
    - Scannable UPI registration QR code (lightbox expandable + downloadable).
    - Enrollment form with **Candidate Full Name**, **WhatsApp Number**, **Preferred Batch**, and recipient WhatsApp selector.
    - **Enroll Now** opens WhatsApp directly with a pre-filled genuine-interest message including the candidate's details and selected batch (plus a **Copy Message** button).
12. **Interactive Refund Policy Estimator (`#refund`)**
    - Lets candidates select withdrawal timing (`Before Start`, `Day 1`, `Day 2`, `Day 3`, `After Day 3`) to understand eligibility and daily mess charges transparently.
13. **How To Navigate & Footer**
    - Campus directions, Google Maps link, and Aadhya's quote & painting.
    - Mobile-friendly **2-row route trail** (no horizontal scrolling) showing stops 1–4 on top and stops 5–7 uphill below.
    - Quiet **Admin Sign In** link in the footer for authorized staff, plus a **Brochure PDF** download shortcut.

---

## Admin Dashboard Features

Accessed via **Admin Sign In** in the footer (verified Google account required). Once authorized, the **Admin** button appears in the navbar.

The dashboard features a dark obsidian-and-brass theme (including custom vertical/horizontal scrollbars and dark native date pickers) and **6 management tabs**:

1. **Batches & Queue**
   - Add new upcoming batches (batch number, start/end dates, optional formatted display text, duration).
   - Automatic **Top 3 display & Queue system**: the 3 soonest active upcoming batches display live on the website; additional future batches wait in the queue and automatically promote as earlier batches finish, get cancelled, or are removed.
   - **Edit**, **Cancel / Restore**, and **Remove** controls on every batch (including initial brochure defaults, which auto-persist to Firestore on first edit/cancel/remove).
   - Permanent removal uses an inline confirmation prompt (no browser pop-up alerts).
   - Cancelled, past, and archived batches are grouped separately and can be restored anytime.
   - Includes a one-click **Load Brochure Batches** button to import default Batches 45, 46, and 47.
2. **Notices**
   - Publish, edit, **Pin / Unpin**, and delete announcements anytime.
   - Choose category (`General Notice`, `Batch Update`, `Event`, `Urgent`), headline (max 120 chars), and message (max 600 chars).
3. **Gallery**
   - Upload photos directly from a device (auto-compressed on the client below ~440 KB in JPG format so they fit cleanly in Firestore) **or** paste an HTTPS/local image URL.
   - Add caption, optional batch label, and message below the photo (max 600 chars).
   - Edit metadata/image or delete photos anytime.
4. **Reviews**
   - Filter between **Pending**, **Approved**, and **Rejected** submissions.
   - One-click **Approve**, **Reject**, **Delete**, and **Refresh**.
5. **Content & Images**
   - **Page Text**: Edit 30+ main-page text fields (hero headlines, WhatsApp numbers, vision story, social links, quotes, fees, enrollment notice, campus address, Google Maps URL) with per-field **Reset** to brochure default.
   - **All Images**: Replace any of the **21 site images** (logo, hero portrait, emblem, compass, vision portrait, video thumbnail, testimonials, banners, training photos, rules silhouette, Monk Family gallery, payment QR, campus banner, Aadhya painting) with an HTTPS URL or reset to default.
   - Saves only modified overrides into `site_content/main` for compact storage.
6. **Admins**
   - Add additional admins by verified Google email (with optional display label).
   - Remove secondary admins anytime.
   - Primary bootstrapped admin email cannot be deleted from the UI or Firestore rules.

Header actions also include **Download PDF**, **Sign Out**, and **Close** (`Esc` supported).

---

## Dynamic Brochure PDF Generator

Implemented entirely in the browser using **jsPDF** (`src/lib/generateBrochurePdf.ts`):
- Available from the **Hero**, **Footer**, and **Admin Dashboard** header.
- Automatically pulls the **live top 3 upcoming batches** (or an upcoming-dates card if none are scheduled), **edited site text**, and **updated photos**.
- Renders Devanagari script (e.g., Aadhya's quote) via an offscreen canvas image so non-Latin text displays cleanly.
- External image URLs must allow CORS to embed into the generated PDF; local brochure assets and uploaded data URLs embed directly.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Backend / Auth / DB | Firebase Authentication (Google Sign-In) + Cloud Firestore |
| PDF Generation | jsPDF (client-side) |
| Fonts | Oswald (display), Plus Jakarta Sans (body), JetBrains Mono (tabular numerals) |

---

## Firebase Data Model & Security

Security rules are defined in `firestore.rules` with a global default-deny policy and strict field validation (`hasAll`, `hasOnly`, type/length checks, URL safety, and `request.time` timestamp checks).

| Collection / Document | Public Access | Admin / User Access | Purpose |
| --- | --- | --- | --- |
| `/admins/{adminEmail}` | None | Verified users may read their own record; admins manage secondary admins (primary email protected from deletion) | Admin role allowlist (lowercase email ID) |
| `/site_content/main` | Read | Admin create/update | Compact map of overridden text & image URLs |
| `/batches/{batchId}` | Read | Admin create/update/delete | Upcoming, queued, cancelled/archived, and past batches |
| `/notices/{noticeId}` | Read | Admin create/update/delete | Notice Board announcements (`info`, `batch`, `event`, `urgent`, `pinned`) |
| `/gallery/{photoId}` | Read | Admin create/update/delete | Batch gallery photos (compressed data URL or HTTPS/asset URL), caption, batch label, message |
| `/reviews/{reviewId}` | Read approved only | Signed-in verified users create `pending` reviews and read/delete their own; admins moderate (`approved`/`rejected`) and delete | Moderated 1–5 star reviews (50–70 words) |

> **Important:** Always review and harden `firestore.rules` before launching broadly in production.

---

## Design System

- **Background (Obsidian):** `#100B0A`
- **Card Surface:** `#181210` / `#211916`
- **Primary Accent (Brass):** `#E5B352` (hover: `#F0C46C`)
- **Urgent / Cancel Accent (Crimson):** `#821D2A`
- **Typography Ink:** `#F5F1EA` (primary), `#C9BFB4` (secondary), `#9A8D81` (muted)
- **Scrollbars:** Custom dark obsidian-and-brass `.theme-scroll` and global `::-webkit-scrollbar` / `scrollbar-color` styling with `color-scheme: dark`.
- **Accessibility:** Keyboard `Escape` closing for modals/admin panel, `:focus-visible` brass outline, and `prefers-reduced-motion` support.

---

## Project Structure

```text
├── firebase-applet-config.json   # Firebase client configuration & database ID
├── firebase-blueprint.json       # Firestore entity & collection schema blueprint
├── firestore.rules               # Firestore security & validation rules
├── index.html                    # HTML entry point & metadata
├── metadata.json                 # App name & description
├── package.json                  # Dependencies & npm scripts
├── public/
│   └── assets/
│       └── brochure/             # 21 original brochure images & QR code
└── src/
    ├── App.tsx                   # App state, Firestore loading, routing (#/all-gallery)
    ├── index.css                 # Tailwind v4 theme tokens & dark-brass scrollbars
    ├── data/
    │   └── brochure.ts           # Static brochure data (rules, promises, refund, checklist)
    ├── lib/
    │   ├── cms.ts                # Types, defaults, editable fields, sorting, compression & download helpers
    │   ├── firebase.ts           # Firebase initialization, Google Auth, error helper
    │   └── generateBrochurePdf.ts# Live client-side brochure PDF generator
    └── components/
        ├── AdminPanel.tsx        # 6-tab Admin Dashboard modal
        ├── EnrollmentAndRefund.tsx # QR, WhatsApp enrollment form & refund estimator
        ├── ErrorBoundary.tsx     # Graceful runtime error boundary
        ├── GalleryPage.tsx       # Dedicated #/all-gallery page with infinite lazy loading
        ├── GallerySection.tsx    # Main-page 6-photo gallery preview
        ├── HeroAndVision.tsx     # Hero banner, batch selector & Col Bharwan vision
        ├── LightboxModal.tsx     # Zoomable image/QR modal with download button
        ├── Navbar.tsx            # Sticky header, bell icon, mobile drawer & admin trigger
        ├── NoticeBoardSection.tsx# Public Notice Board with tags & pinned sorting
        ├── PackingChecklist.tsx  # Packing checklist section
        ├── ReviewsSection.tsx    # Approved reviews grid & 50–70 word submission form
        ├── RulesAndMonkFamily.tsx# Programme rules & 18 Promises
        ├── SafeImage.tsx         # Resilient image wrapper
        ├── SocialAndJoin.tsx     # Social media links, featured quote & eligibility
        ├── TrainingSection.tsx   # Offerings & training methodology
        └── TravelAndFooter.tsx   # Directions, mobile 2-row route trail, footer & quick bar
```

---

## Local Setup & Scripts

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Type-check codebase
npm run lint

# Build production bundle
npm run build

# Preview production build
npm run preview
```

---

## Capacity & Running Cost Notes

- **Frontend & PDF Hosting:** Static files served over CDN; PDF generation runs inside each visitor's browser.
- **Gallery Storage (Firestore Free Tier — 1 GiB total):** Uploaded photos auto-compress under ~440 KB, allowing roughly **2,200–4,500 uploaded photos** directly in Firestore (or far more if using external HTTPS/CDN image URLs).
- **Free Tier (Spark) Traffic Estimates:**
  - **Reads:** ~25–98 Firestore reads per initial page load (~500–2,000 visits/day out of 50,000 free reads/day).
  - **Bandwidth (main free-tier bottleneck):** Loading 6 Firestore-stored photos transfers up to ~2–2.6 MB per visit (~3,800–5,000 full visits/month within the 10 GiB/month egress cap). Moving gallery images to external CDN/Storage links removes this bottleneck.
- **Paid Tier (Blaze):** Pay-as-you-go scaling for high-traffic spikes while retaining the daily free allowance.

---

## Client Handover Guide

To hand full administrative and Firebase ownership to a client:

1. **Create or Transfer Firebase Project**
   - *Fresh setup:* Have the client create a Firebase project under their Google account, enable **Cloud Firestore** and **Authentication → Google Sign-In**, register a Web App, and share their `firebaseConfig`.
   - *Transfer existing:* Add the client's Google email as **Owner** in Firebase Console (**Project Settings → Users and permissions**), confirm acceptance, then remove your own email after handover.
2. **Switch Primary Admin Email**
   - Update `BOOTSTRAPPED_ADMIN_EMAIL` in `src/lib/firebase.ts`.
   - Replace the bootstrapped admin email in `firestore.rules` (in both `isBootstrappedAdmin()` and the `/admins/{adminEmail}` delete guard).
3. **Update Firebase Config & Publish Rules**
   - Replace `firebase-applet-config.json` with the client's Web App config (and database ID—typically `(default)`).
   - Deploy or paste the updated `firestore.rules` into **Firestore Database → Rules** and click **Publish**.
4. **Authorize Live Domain**
   - Add the client's production domain under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works on the live URL.
5. **Deploy & Test**
   - Build (`npm run build`) and deploy to the client's hosting account, then verify the client can sign in via the footer **Admin Sign In** link and open the **Admin Dashboard**.
