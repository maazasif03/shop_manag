# Shop Management System

A full-featured **Electron desktop application** for small-to-medium shop management, built with React + TypeScript frontend, Express.js + MongoDB backend, and packaged as a native Windows executable via electron-builder.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Key Features](#key-features)
3. [Tech Stack](#tech-stack)
4. [System Architecture](#system-architecture)
5. [Project Structure](#project-structure)
6. [Database Schema](#database-schema)
7. [REST API Endpoints](#rest-api-endpoints)
8. [Getting Started](#getting-started)
9. [Authentication & Security](#authentication--security)
10. [Packaging & Distribution](#packaging--distribution)
11. [Key Design Decisions](#key-design-decisions)
12. [Troubleshooting](#troubleshooting)

---

## Project Overview

This is a **3-tier monorepo** desktop application that bundles:
- A **React/TypeScript SPA** (Vite-build) as the UI layer
- An **Express.js REST API** as the backend service layer
- An **Electron wrapper** that launches both the backend (as a child Node process) and the frontend UI in a native BrowserWindow

The app is designed for single-owner, single-admin retail shops. The first user to sign up becomes the system admin (locked by an `ADMIN_KEY` to prevent unauthorized account creation).

---

## Key Features

### User & Shop Onboarding
- Email/password signup protected by an Admin Key (`ADMIN2026` by default)
- Shop profile setup: name, owner, business type, address, phone, logo, shop photo
- Profile & password update flows

### Dashboard
- Real-time KPI cards: **Total Revenue**, **Total Orders**, **Total Customers**, **Low Stock Items**
- Revenue trend chart (line)
- Orders-by-status breakdown (pie/donut)
- Top-selling products
- Inventory category distribution

### Product Inventory (`/products`)
- CRUD operations with SKU, category, supplier, price, stock, reorder level
- Dynamic stock status: `in_stock` / `low_stock` / `out_of_stock` (virtual field)
- Low-stock alerts endpoint
- Full-text search across name/SKU/category
- Product statistics (inventory value, counts)

### Order Management (`/orders`, `/orders/create`)
- Order creation with line items (auto-looks up product name/price from Product DB)
- Auto-generated order IDs: `ORD-001`, `ORD-002`, ...
- Customer auto-onboarding via phone (find-or-create by normalized phone)
- Order status lifecycle: `pending` → `processing` → `completed` / `cancelled`
- Payment methods: `cash`, `credit card`, `jazzcash`
- Auto stock deduction on completed orders (see `orderStockHelper.js`)

### Stock Movements (`/stock`)
- Track every `In` / `Out` / `Adjustment` movement per product
- Full audit history with reason notes
- Stock statistics & date-range filtering

### Customers (`/customers`)
- Auto-created from orders (phone-based dedup)
- Per-customer order history & stats
- CRUD + search + sort + pagination

### Vendors (`/vendors`)
- Vendor/supplier management: email, phone, address, products supplied, total purchases, rating (0–5), status
- Vendor statistics endpoint

### Reports (`/reports`)
- **Sales Report** (time-range selectable)
- **Inventory Report**
- **Customer Report**
- **Vendor Report**
- **Sales Trend** (line chart)
- **Orders by Month** (bar chart)
- **Export** to CSV or JSON format (`csv-writer`)

---

## Tech Stack

### Frontend (`src/`)
| Layer | Libraries |
|-------|-----------|
| Framework | **React 18.3**, **TypeScript** |
| Build Tool | **Vite 6.3** |
| Router | **React Router 7** (Hash Router — critical for Electron file:// loading) |
| Styling | **Tailwind CSS 4**, `@tailwindcss/vite`, `class-variance-authority`, `tailwind-merge`, `clsx` |
| UI Components | **Radix UI** primitives (`@radix-ui/react-*`), **shadcn/ui**–style components under `src/app/components/ui/` |
| Icons | `lucide-react`, `@mui/icons-material` (Material UI 7.3) |
| State / Data | React Context (`AuthContext`, `ShopContext`), **Axios** w/ interceptors |
| Forms | `react-hook-form` (v7.55) |
| Charts | **Recharts 2.15** |
| Extras | `date-fns`, `motion` (Framer Motion), `sonner` (toasts), `canvas-confetti`, `next-themes` |

### Backend (`backend/`)
| Layer | Libraries |
|-------|-----------|
| Runtime | **Node.js** (CommonJS `.js`) |
| Server | **Express 4.18** |
| Database | **MongoDB** via **Mongoose 8.0** |
| Auth | **JWT** (`jsonwebtoken` 9.0, 7-day tokens), **bcryptjs** (10-salt password hashing) |
| Validation | `express-validator` 7.0 |
| File Upload | `multer` 2.1 (multipart form data → `backend/uploads/`, served statically at `/uploads`) |
| CORS | `cors` 2.8 (all origins open — tighten in production) |
| Export | `csv-writer` 1.6 |
| Dev Server | `nodemon` 3.0 |

### Desktop Shell (`electron/`)
| Component | Details |
|-----------|---------|
| Runtime | **Electron 41** |
| Entry | [`electron/main.cjs`](file:///p:/electron/Shop_Backup/Shop-main/electron/main.cjs) |
| Preload | [`electron/preload.js`](file:///p:/electron/Shop_Backup/Shop-main/electron/preload.js) (version injection) |
| Security | `nodeIntegration: false`, `contextIsolation: true` |
| Window | 1200×800, hardware acceleration disabled (fixes Windows white-screen) |
| Packaging | **electron-builder 26.8** → NSIS Windows installer (`release/`) |
| Dev Runner | `concurrently` + `wait-on` (frontend at 5173 → backend at 5000 → Electron) |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Electron Process                      │
│                                                           │
│  ┌──────────────────────┐    ┌───────────────────────┐   │
│  │  BrowserWindow (UI)  │    │  Backend Node Process  │   │
│  │                      │    │   (spawned child)      │   │
│  │  React SPA (hash     │    │                       │   │
│  │  router, file://)    │◄──►│  Express @ :5000      │   │
│  │                      │HTTP│  MongoDB via Mongoose │   │
│  │ Axios → localhost:   │    │                       │   │
│  │ 5000/api             │    │  /uploads static      │   │
│  └──────────────────────┘    └───────────────────────┘   │
│                                                           │
│  (Packaged app: backend unpacked to app.asar.unpacked/)   │
└─────────────────────────────────────────────────────────┘
```

**Dev mode (npm run dev):**
- Vite serves the SPA on `http://localhost:5173`
- Nodemon serves the API on `http://localhost:5000`
- Electron loads `localhost:5173` in the BrowserWindow

**Production mode (packaged .exe):**
- Electron loads built `dist/index.html` via `loadFile()` (file://)
- Backend is spawned as a child Node process from `app.asar.unpacked/backend/server.js`
- API still listens on `localhost:5000`

---

## Project Structure

```
Shop-main/
├── electron/
│   ├── main.cjs          # Electron main: window, backend spawn, lifecycle
│   └── preload.js        # DOMContentLoaded version injection
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── ui/       # shadcn-style UI primitives (~48 components)
│   │   │   ├── figma/ImageWithFallback.tsx
│   │   │   └── Layout.tsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx   # JWT login/signup/profile state
│   │   │   └── ShopContext.tsx   # Shop metadata localStorage
│   │   ├── data/mockData.ts
│   │   ├── pages/        # Login, Signup, Dashboard, Orders (+create),
│   │   │                 # Products, Stock, Customers, Vendors,
│   │   │                 # Reports, Access, NotFound, ShopOnboarding
│   │   ├── services/api.ts      # Axios instance + all typed API methods
│   │   ├── App.tsx
│   │   └── routes.tsx   # createHashRouter() definition
│   ├── imports/         # Static images
│   ├── styles/          # fonts, index, tailwind, theme CSS
│   └── main.tsx         # React root
├── backend/
│   ├── config/db.js     # Mongoose connect()
│   ├── controllers/     # auth, customer, order, product, report,
│   │                    # stock, vendor — thin HTTP → model/service
│   ├── middleware/
│   │   ├── auth.js      # protect() JWT guard + generateToken()
│   │   ├── upload.js    # multer config (shopPhoto + logo fields)
│   │   └── validation.js # express-validator chains
│   ├── models/          # User, Product, Order, Customer, Vendor, StockMovement
│   ├── modules/dashboard/  # dashboard.routes / .controller / .service
│   ├── routes/          # Express Router mounting for each domain
│   ├── uploads/         # Stored images (static at /uploads)
│   ├── utils/orderStockHelper.js  # Stock deduction on order complete
│   ├── .env / .env.example
│   ├── package.json
│   └── server.js        # App bootstrap, routes, error handlers, :5000 listen
├── dist/                # Vite build output (populated after npm run build)
├── release/             # electron-builder output (installer + unpacked)
├── guidelines/Guidelines.md
├── vite.config.ts       # Vite + React + Tailwind + @ alias + figma asset plugin
├── package.json         # Root: build scripts, electron-builder config, deps
├── pnpm-workspace.yaml
├── postcss.config.mjs
├── default_shadcn_theme.css
└── index.html           # Vite entry HTML
```

---

## Database Schema

All models use Mongoose with `timestamps: true`. Primary keys are `_id`; some models add a human-readable short ID.

### User (admin-only system)
| Field | Type | Notes |
|-------|------|-------|
| email | String (unique, lowercase, validated) | Login credential |
| password | String (bcrypt-hashed, `select:false`) | Min 6 chars |
| shopName, ownerName, businessType, phone, address, city, state, zipCode | String | Shop metadata |
| shopPhoto, logo | String | Paths in `/uploads/` |
| isAdmin | Boolean | Default `true` (single-admin design) |
| Methods | `comparePassword(pwd)`, `toJSON()` (strips password/\_\_v) |

### Product
| Field | Type | Notes |
|-------|------|-------|
| name | String | Max 200 |
| sku | String (unique, uppercase, indexed) | |
| category | Enum: `electronics/stationery/furniture/accessories/other` | |
| supplier | String | Vendor name |
| price | Number | Min 0 |
| stock | Number | Min 0 |
| reorderLevel | Number | Trigger for low-stock |
| description | String | Max 1000 |
| image | String | |
| **Virtual** `status` | → `out_of_stock` / `low_stock` / `in_stock` | Calculated on the fly |
| **Statics** | `getInventoryValue()`, `getLowStockProducts()`, `getStockStats()` | |

### Order
| Field | Type | Notes |
|-------|------|-------|
| orderId | String (unique) | Auto: `ORD-001`, `ORD-002`… |
| customerId | String | Optional FK to Customer |
| customerName / customerPhone | String | Denormalized for quick display |
| items[] | Sub-doc: { productId (→Product), productName, quantity, price, subtotal } | Min 1 item |
| total | Number | Sum of item subtotals |
| status | Enum: `pending/processing/completed/cancelled` | Default `processing` |
| paymentMethod | Enum: `cash/credit card/jazzcash` | Default `cash` |
| notes | String | |
| **Static** | `calculateTotal(items)` | |
| **Method** | `.recalculateTotal()` | |

### Customer
| Field | Type | Notes |
|-------|------|-------|
| customerId | String | Auto: `C001`, `C002`… |
| name | String | |
| phone | String (unique, indexed) | Find-or-create key |
| email, address | String | Optional |
| **Static** | `findOrCreateByPhone({name, phone, email, address})` | Normalizes phone, updates if found |

### Vendor
| Field | Type | Notes |
|-------|------|-------|
| vendorId | String (unique, required) | User-supplied |
| name, email, phone, address | String | |
| productsSupplied, totalPurchases | Number (min 0) | |
| rating | Number (0–5) | Default 0 |
| status | Enum: `active/inactive` | Default `active` |

### StockMovement
| Field | Type | Notes |
|-------|------|-------|
| product | ObjectId → Product | Required |
| movementType | Enum: `In/Out/Adjustment` | |
| quantity | Number (min 0) | |
| reason | String (max 500) | Audit note |

---

## REST API Endpoints

All prefixed with `http://localhost:5000/api`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/auth/signup` | ❌ | Create admin account (multipart; `adminKey` field checked) |
| POST | `/auth/login` | ❌ | Email/password → `{user, token}` |
| GET | `/auth/me` | ✅ | Current user profile |
| PUT | `/auth/profile` | ✅ | Update shop metadata |
| PUT | `/auth/password` | ✅ | Change password (current + new) |
| PUT | `/auth/profile/images` | ✅ | Upload shopPhoto + logo (multipart) |

### Products
| Method | Path | Auth |
|--------|------|------|
| POST | `/products` | ✅ |
| GET | `/products` | ✅ | Query: `search, category, supplier, status, sortBy, order, page, limit` |
| GET | `/products/:id` | ✅ |
| PUT | `/products/:id` | ✅ |
| DELETE | `/products/:id` | ✅ |
| GET | `/products/alerts/low-stock` | ✅ |
| GET | `/products/stats/overview` | ✅ |

### Orders
| Method | Path | Auth |
|--------|------|------|
| POST | `/orders` | ✅ | Triggers stock deduction; auto-creates Customer by phone |
| GET | `/orders` | ✅ | Query: `search, status, sortBy, order, page, limit` |
| GET | `/orders/:id` | ✅ |
| PUT | `/orders/:id` | ✅ |
| DELETE | `/orders/:id` | ✅ |
| GET | `/orders/stats/overview` | ✅ |

### Stock Movements
| Method | Path | Auth |
|--------|------|------|
| POST | `/stock-movements` | ✅ |
| GET | `/stock-movements` | ✅ | Query: `page, limit, movementType, productId, search, startDate, endDate` |
| GET | `/stock-movements/:id` | ✅ |
| GET | `/stock-movements/stats` | ✅ |

### Vendors
| Method | Path | Auth |
|--------|------|------|
| POST | `/vendors` | ✅ |
| GET | `/vendors` | ✅ | Query: `search, status, page, limit` |
| GET | `/vendors/:id` | ✅ |
| PUT | `/vendors/:id` | ✅ |
| DELETE | `/vendors/:id` | ✅ |
| GET | `/vendors/stats` | ✅ |

### Customers
| Method | Path | Auth |
|--------|------|------|
| GET | `/customers` | ✅ | Query: `search, sortBy, order, page, limit` |
| GET | `/customers/:id` | ✅ | + joined orders |
| DELETE | `/customers/:id` | ✅ |
| GET | `/customers/stats/overview` | ✅ |

### Dashboard
| Method | Path | Auth |
|--------|------|------|
| GET | `/dashboard/overview` | ✅ | All KPIs + charts in one call |
| GET | `/dashboard/kpi` | ✅ | Lightweight KPI-only endpoint |
| GET | `/dashboard/revenue-trend` | ✅ |
| GET | `/dashboard/orders-by-status` | ✅ |
| GET | `/dashboard/top-products` | ✅ |
| GET | `/dashboard/category-distribution` | ✅ |

### Reports
| Method | Path | Auth |
|--------|------|------|
| GET | `/reports/sales?range=` | ✅ | range: `today/week/month/quarter/year/all` |
| GET | `/reports/inventory` | ✅ |
| GET | `/reports/customers?range=` | ✅ |
| GET | `/reports/vendors` | ✅ |
| GET | `/reports/sales-trend?range=` | ✅ |
| GET | `/reports/orders-by-month?range=` | ✅ |
| GET | `/reports/export?type=&format=&range=` | ✅ | type: `sales/inventory/customers/vendors`, format: `csv/json` |

### Health
| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | ❌ | Ping |

---

## Getting Started

### Prerequisites
- **Node.js ≥ 18** (Electron 41 ships its own; dev just needs `node`/`npm`)
- **MongoDB** running locally on `mongodb://localhost:27017` (or change `.env` to a remote URI)
- **npm** (or pnpm — `pnpm-workspace.yaml` exists)
- Windows 10/11 for building the `.exe` installer

### 1. Clone & Install
```powershell
cd p:\electron\Shop_Backup\Shop-main
npm install            # Root deps (electron, vite, frontend packages)
cd backend
npm install            # Backend deps (express, mongoose, etc.)
```

### 2. Configure Environment
Copy `backend/.env.example` → `backend/.env` and edit:
```ini
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/shop_management

# JWT Secret (change this to a secure random string in production)
JWT_SECRET=your_jwt_secret_key_here

# Admin Key for signup validation — require this on signup form
ADMIN_KEY=ADMIN2026

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

### 3. Start MongoDB
Ensure your MongoDB instance is running. For a quick local MongoDB:
```powershell
# If using MongoDB Community Server (Windows service):
net start MongoDB

# Or via Docker:
# docker run -d -p 27017:27017 --name shop-mongo mongo
```

### 4. Run in Development Mode
```powershell
cd p:\electron\Shop_Backup\Shop-main
npm run dev
```
This concurrently runs:
1. `vite` (frontend HMR on `http://localhost:5173`)
2. `nodemon backend/server.js` (backend on `http://localhost:5000`)
3. Waits for port 5173, then opens `electron .` (BrowserWindow loads 5173 with DevTools)

### 5. Build Frontend Only
```powershell
npm run build        # Outputs to dist/
```

### 6. Build Windows Installer (.exe)
```powershell
npm run dist:win     # vite build → electron-builder --win (NSIS installer)
# Output in release/:
#   Shop Management System Setup 0.0.1.exe      <- Installer
#   win-unpacked/Shop Management System.exe    <- Portable
```

---

## Authentication & Security

- **JWT Flow** — `POST /auth/login` returns a signed `token` (7-day expiry). Frontend stores in `localStorage['token']`. Axios request interceptor attaches it as `Authorization: Bearer`. 401 responses (except login) auto-clear storage and redirect to `#/login`.
- **Password Storage** — bcryptjs with `genSalt(10)`. `User` schema has `select:false` on `password`; `comparePassword()` is the only way to verify.
- **Admin Key** — Signup requires an `adminKey` field matching `process.env.ADMIN_KEY` (default `ADMIN2026`). This prevents public registrations; change it before production.
- **Electron Hardening** — `nodeIntegration:false`, `contextIsolation:true`. The preload only injects version text; no IPC bridge currently exists — all backend access is via HTTP (which requires the backend process to be running).
- **CORS** — Currently open (`app.use(cors())`). For production restrict to `localhost` or file:// origins.
- **File Uploads** — multer writes to `backend/uploads/`, served statically. No virus scanning / type whitelisting yet (recommended to add).

---

## Packaging & Distribution

The root [`package.json`](file:///p:/electron/Shop_Backup/Shop-main/package.json) `build` block (`electron-builder`):

```jsonc
{
  "appId": "com.shop.management",
  "productName": "Shop Management System",
  "directories": { "output": "release" },
  "files": ["dist/**/*", "electron/**/*", "backend/**/*", "package.json"],
  "asar": true,
  "asarUnpack": ["backend/**/*"],   // Node child_process needs raw files
  "win": { "target": "nsis" }
}
```

**Why `asarUnpack: backend/**/*`?** The main process `spawn(process.execPath, [server.js])` to run the backend. Files inside the `.asar` archive aren't real filesystem paths for Node's child_process, so they must be unpacked to `resources/app.asar.unpacked/backend/`. [`main.cjs#L16-L17`](file:///p:/electron/Shop_Backup/Shop-main/electron/main.cjs#L16-L17) rewrites paths accordingly.

Backend logs in production:
- stdout: forwarded to Electron console
- stderr: appended to `app.getPath('userData')/backend-stderr.log`
- errors: `backend-error.log` in same folder

---

## Key Design Decisions

1. **Hash Router** ([`routes.tsx`](file:///p:/electron/Shop_Backup/Shop-main/src/app/routes.tsx)) — Electron loads the built SPA from `file://`; BrowserRouter's HTML5 history doesn't work. The 401 redirect also uses `window.location.hash = '#/login'`.

2. **Single Admin Model** — `isAdmin` defaults `true`; no multi-user RBAC. The Admin Key on signup gates the first (and only intended) account.

3. **Customer ↔ Order Linking by Phone** — Orders carry `customerName/customerPhone`. The `Customer` model auto-grows via `findOrCreateByPhone()` in the order flow. This keeps order creation 1-step without forcing the cashier to pre-register customers.

4. **Auto-Generated Short IDs** — `orderId`/`customerId` are regex-matched (`ORD-(\d+)` / `C(\d+)`) + `padStart(3,'0')`. Not atomic/race-safe (counts on `findOne().sort(-1)`); acceptable for low-volume single-shop use but not horizontally scalable.

5. **Dashboard Service Layer** — Dashboard controller delegates to [`dashboard.service.js`](file:///p:/electron/Shop_Backup/Shop-main/backend/modules/dashboard/dashboard.service.js), aggregating parallel `Promise.all()` calls for KPIs.

6. **Hardware Acceleration Disabled** — `app.disableHardwareAcceleration()` in [`main.cjs#L8`](file:///p:/electron/Shop_Backup/Shop-main/electron/main.cjs#L8) is a known workaround for Chromium white-screen crashes on certain Windows GPU/driver combos.

7. **Backend As A Child Process** — A single-port/embedded DB would be simpler, but this design lets the same Express code run standalone (`cd backend && npm start`) for web deployment or debugging without Electron.

---

## Troubleshooting

| Symptom | Cause & Fix |
|---------|-------------|
| **White screen on launch** (packaged) | GPU driver issue; already mitigated by `disableHardwareAcceleration()`. Also ensure `dist/index.html` was built first. |
| **"Network error. Please check if the server is running."** on login | Backend process isn't listening on :5000. Check: (a) MongoDB is up, (b) in packaged mode check `%APPDATA%/Shop Management System/backend-stderr.log` or `backend-error.log`, (c) dev mode — confirm `npm run dev:backend` succeeded. |
| **Signup: "Invalid admin key"** — Signup form value must match `backend/.env` `ADMIN_KEY`. Default is literally `ADMIN2026`. |
| **Signup: "User already exists with this email"** — Single-admin design; delete the record directly from Mongo (`db.users.deleteOne({email})`) to reset. |
| **Backend 401 from a route that should be public** — Check the route is mounted *before* the `protect()` middleware in `server.js` / the route file. |
| **Electron app opens but stays blank** (dev) — Vite hasn't finished bundling yet. `wait-on` should prevent this; if not, reload the window (F12 → Ctrl+R). |
| **Build fails: "cannot find favicon.ico"** — `main.cjs` references `../public/favicon.ico`; if missing, remove the `icon:` line from `BrowserWindow` options or add the file. |
| **Installer never creates shortcut / doesn't launch** — Check Windows Defender / antivirus logs; electron-builder NSIS installers are commonly flagged. Add the `release/` folder to exclusions or sign the binary with a code-signing cert. |
| **Product image / shop photo not loading** — URL expects `/uploads/<filename>` served by Express from `backend/uploads/`. Confirm (a) file exists, (b) backend is running, (c) in packaged app `backend/uploads` is inside `app.asar.unpacked`. |
| **Token expired redirect loop** — JWT has `expiresIn: '7d'`. Clear `localStorage['token']` or re-login. The interceptor catches 401 and redirects; the guard in [`App.tsx#L12-L17`](file:///p:/electron/Shop_Backup/Shop-main/src/app/App.tsx#L12-L17) also checks `isLoggedIn`. |
