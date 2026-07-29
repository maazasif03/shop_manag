# 🏪 Shop Management System

A full-featured **desktop shop management application** built with **Electron, React, TypeScript, Express.js, and MongoDB**. The system is designed for small-to-medium retail businesses to manage products, inventory, orders, customers, vendors, stock movements, reports, and shop information from a single Windows desktop application.

The application uses a **3-tier monorepo architecture** and is packaged as a native Windows executable using **electron-builder**.

---

## 📸 Application Screenshots

<table align="center">
<tr>
<td align="center">
<img src="https://github.com/user-attachments/assets/7ec5c28e-515e-4dda-b06d-f38ff1b3d932" width="400"/>
</td>
<td align="center">
<img src="https://github.com/user-attachments/assets/b20426ea-7b3a-4a50-883d-b022053ec95a" width="400"/>
</td>
</tr>
</table>

---

## 📑 Table of Contents

1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Tech Stack](#-tech-stack)
4. [System Architecture](#-system-architecture)
5. [Project Structure](#-project-structure)
6. [Database Schema](#-database-schema)
7. [REST API](#-rest-api)
8. [Getting Started](#-getting-started)
9. [Authentication & Security](#-authentication--security)
10. [Packaging & Distribution](#-packaging--distribution)
11. [Key Design Decisions](#-key-design-decisions)
12. [Troubleshooting](#-troubleshooting)

---

# 📌 Project Overview

**Shop Management System** is a desktop-based business management solution designed for single-owner and single-admin retail shops.

The application combines:

* **React + TypeScript** frontend
* **Express.js + MongoDB** backend
* **Electron** desktop shell
* **JWT-based authentication**
* **Mongoose** database modeling
* **REST API** communication
* **Electron Builder** for Windows packaging

The system allows shop owners to manage their complete day-to-day operations, including inventory, sales, orders, customers, vendors, stock movements, and business reports.

### Application Architecture

The project follows a **3-tier monorepo architecture**:

```text
┌─────────────────────────────────────────────────────────┐
│                    Electron Desktop App                  │
│                                                           │
│  ┌──────────────────────┐    ┌────────────────────────┐ │
│  │    React Frontend    │    │    Express Backend     │ │
│  │                      │    │                        │ │
│  │  React + TypeScript  │◄──►│  Node.js + Express     │ │
│  │  Vite + Tailwind     │HTTP│  MongoDB + Mongoose    │ │
│  │  React Router        │    │  REST API              │ │
│  │                      │    │                        │ │
│  └──────────────────────┘    └────────────┬───────────┘ │
│                                           │              │
│                                           ▼              │
│                                   ┌───────────────┐      │
│                                   │    MongoDB    │      │
│                                   └───────────────┘      │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

The first user to sign up becomes the system administrator. Account creation is protected using an **Admin Key**.

---

# ✨ Key Features

## 👤 User & Shop Onboarding

* Email and password authentication
* Admin Key-protected signup
* Shop profile setup
* Shop name and owner information
* Business type
* Address and contact details
* Shop logo upload
* Shop photo upload
* Profile update functionality
* Password update functionality

---

## 📊 Dashboard

The dashboard provides a centralized overview of shop performance.

* Total Revenue
* Total Orders
* Total Customers
* Low Stock Items
* Revenue trend chart
* Orders-by-status breakdown
* Top-selling products
* Inventory category distribution
* Dashboard KPI statistics

---

## 📦 Product Inventory

Available under `/products`.

* Create, read, update, and delete products
* SKU management
* Product categories
* Supplier information
* Product pricing
* Stock quantity tracking
* Reorder level configuration
* Product descriptions
* Product images
* Dynamic stock status

  * `in_stock`
  * `low_stock`
  * `out_of_stock`
* Low-stock alerts
* Full-text product search
* Search by name, SKU, or category
* Product statistics
* Inventory value calculation

---

## 🛒 Order Management

Available under `/orders` and `/orders/create`.

* Create customer orders
* Add multiple line items
* Automatic product name and price lookup
* Automatically generated order IDs

  * `ORD-001`
  * `ORD-002`
  * `ORD-003`
* Automatic customer onboarding through phone number
* Find-or-create customer functionality
* Customer phone normalization
* Order status lifecycle

  * `pending`
  * `processing`
  * `completed`
  * `cancelled`
* Payment methods

  * Cash
  * Credit Card
  * JazzCash
* Order notes
* Automatic stock deduction for completed orders
* Order statistics

---

## 📦 Stock Movement Management

Available under `/stock`.

* Track stock `In` movements
* Track stock `Out` movements
* Track stock `Adjustment` movements
* Product-based movement tracking
* Stock audit history
* Reason notes for stock changes
* Stock statistics
* Date-range filtering

---

## 👥 Customer Management

Available under `/customers`.

* Automatic customer creation from orders
* Phone-based customer deduplication
* Customer CRUD operations
* Customer search
* Customer sorting
* Pagination
* Individual customer order history
* Customer statistics

---

## 🚚 Vendor Management

Available under `/vendors`.

* Vendor and supplier management
* Vendor email and phone
* Vendor address
* Products supplied
* Total purchases
* Vendor rating from 0–5
* Active/inactive vendor status
* Vendor statistics

---

## 📈 Reports & Analytics

Available under `/reports`.

### Sales Reports

* Time-range sales reports
* Today
* Week
* Month
* Quarter
* Year
* All-time

### Inventory Reports

* Product inventory overview
* Stock information
* Inventory statistics

### Customer Reports

* Customer activity and statistics

### Vendor Reports

* Vendor-related business information

### Charts

* Sales trend line chart
* Orders by month bar chart

### Data Export

Reports can be exported as:

* CSV
* JSON

Supported export types:

* Sales
* Inventory
* Customers
* Vendors

---

# 🛠️ Tech Stack

## Frontend

| Technology      | Purpose                     |
| --------------- | --------------------------- |
| React 18.3      | UI framework                |
| TypeScript      | Type-safe development       |
| Vite 6.3        | Frontend build tool         |
| React Router 7  | Application routing         |
| Hash Router     | Electron-compatible routing |
| Tailwind CSS 4  | Styling                     |
| Radix UI        | UI primitives               |
| shadcn/ui       | Reusable UI components      |
| Lucide React    | Icons                       |
| Material UI 7.3 | Additional icons            |
| React Context   | Global state management     |
| Axios           | API communication           |
| React Hook Form | Form handling               |
| Recharts 2.15   | Data visualization          |
| date-fns        | Date utilities              |
| Motion          | Animations                  |
| Sonner          | Toast notifications         |
| Canvas Confetti | Visual effects              |
| next-themes     | Theme management            |

---

## Backend

| Technology        | Purpose               |
| ----------------- | --------------------- |
| Node.js           | Backend runtime       |
| Express 4.18      | REST API framework    |
| MongoDB           | Database              |
| Mongoose 8.0      | MongoDB ODM           |
| JWT               | Authentication        |
| bcryptjs          | Password hashing      |
| express-validator | Request validation    |
| Multer 2.1        | File uploads          |
| CORS              | Cross-origin requests |
| csv-writer        | CSV report exports    |
| Nodemon           | Development server    |

---

## Desktop Application

| Technology             | Purpose                                     |
| ---------------------- | ------------------------------------------- |
| Electron 41            | Desktop application shell                   |
| Electron BrowserWindow | Application window                          |
| Preload Script         | Secure renderer integration                 |
| electron-builder 26.8  | Windows application packaging               |
| NSIS                   | Windows installer                           |
| Concurrently           | Run multiple development processes          |
| wait-on                | Wait for services before launching Electron |

---

# 🏗️ System Architecture

## Development Mode

When running:

```powershell
npm run dev
```

The application starts three processes:

```text
Vite
│
├── Frontend
│   └── http://localhost:5173
│
Express + Nodemon
│
├── Backend API
│   └── http://localhost:5000
│
Electron
│
└── Loads frontend from
    └── http://localhost:5173
```

The React frontend communicates with the Express backend using Axios:

```text
React UI
   │
   │ HTTP / Axios
   ▼
Express REST API
   │
   │ Mongoose
   ▼
MongoDB
```

---

## Production Mode

After packaging:

```text
Electron Application
│
├── React Frontend
│   └── dist/index.html
│
├── Express Backend
│   └── Spawned as child Node.js process
│
└── MongoDB
    └── Connected through Mongoose
```

The production application:

1. Loads the React build using `loadFile()`
2. Starts the Express backend as a child process
3. Backend listens on port `5000`
4. React communicates with the backend through `localhost:5000`
5. MongoDB stores application data

---

# 📁 Project Structure

```text
Shop-main/
│
├── electron/
│   ├── main.cjs
│   └── preload.js
│
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── figma/
│   │   │   │   └── ImageWithFallback.tsx
│   │   │   └── Layout.tsx
│   │   │
│   │   ├── contexts/
│   │   │   ├── AuthContext.tsx
│   │   │   └── ShopContext.tsx
│   │   │
│   │   ├── data/
│   │   │   └── mockData.ts
│   │   │
│   │   ├── pages/
│   │   │   ├── Login
│   │   │   ├── Signup
│   │   │   ├── Dashboard
│   │   │   ├── Orders
│   │   │   ├── Create Order
│   │   │   ├── Products
│   │   │   ├── Stock
│   │   │   ├── Customers
│   │   │   ├── Vendors
│   │   │   ├── Reports
│   │   │   ├── Access
│   │   │   ├── NotFound
│   │   │   └── ShopOnboarding
│   │   │
│   │   ├── services/
│   │   │   └── api.ts
│   │   │
│   │   ├── App.tsx
│   │   └── routes.tsx
│   │
│   ├── imports/
│   │   └── Static images
│   │
│   ├── styles/
│   │   ├── fonts
│   │   ├── index
│   │   ├── tailwind
│   │   └── theme CSS
│   │
│   └── main.tsx
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── auth
│   │   ├── customer
│   │   ├── order
│   │   ├── product
│   │   ├── report
│   │   ├── stock
│   │   └── vendor
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── validation.js
│   │
│   ├── models/
│   │   ├── User
│   │   ├── Product
│   │   ├── Order
│   │   ├── Customer
│   │   ├── Vendor
│   │   └── StockMovement
│   │
│   ├── modules/
│   │   └── dashboard/
│   │       ├── dashboard.routes.js
│   │       ├── dashboard.controller.js
│   │       └── dashboard.service.js
│   │
│   ├── routes/
│   │   └── Domain-specific routers
│   │
│   ├── uploads/
│   │   └── Uploaded images
│   │
│   ├── utils/
│   │   └── orderStockHelper.js
│   │
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── dist/
│   └── Vite production build
│
├── release/
│   └── Electron Builder output
│
├── guidelines/
│   └── Guidelines.md
│
├── vite.config.ts
├── package.json
├── pnpm-workspace.yaml
├── postcss.config.mjs
├── default_shadcn_theme.css
└── index.html
```

---

# 🗄️ Database Schema

All MongoDB models use **Mongoose** and `timestamps: true`.

## User

| Field        | Type    | Description                  |
| ------------ | ------- | ---------------------------- |
| email        | String  | Unique, lowercase, validated |
| password     | String  | bcrypt-hashed                |
| shopName     | String  | Shop name                    |
| ownerName    | String  | Owner name                   |
| businessType | String  | Business type                |
| phone        | String  | Contact number               |
| address      | String  | Shop address                 |
| city         | String  | City                         |
| state        | String  | State                        |
| zipCode      | String  | ZIP code                     |
| shopPhoto    | String  | Uploaded shop photo          |
| logo         | String  | Uploaded shop logo           |
| isAdmin      | Boolean | Defaults to `true`           |

Methods:

* `comparePassword()`
* `toJSON()`

---

## Product

| Field        | Type   | Description          |
| ------------ | ------ | -------------------- |
| name         | String | Product name         |
| sku          | String | Unique uppercase SKU |
| category     | Enum   | Product category     |
| supplier     | String | Supplier name        |
| price        | Number | Product price        |
| stock        | Number | Available quantity   |
| reorderLevel | Number | Low-stock threshold  |
| description  | String | Product description  |
| image        | String | Product image        |

Virtual field:

```text
status
├── in_stock
├── low_stock
└── out_of_stock
```

Statics:

* `getInventoryValue()`
* `getLowStockProducts()`
* `getStockStats()`

---

## Order

| Field         | Type   | Description                 |
| ------------- | ------ | --------------------------- |
| orderId       | String | `ORD-001`, `ORD-002`, etc.  |
| customerId    | String | Optional customer reference |
| customerName  | String | Customer name               |
| customerPhone | String | Customer phone              |
| items         | Array  | Order line items            |
| total         | Number | Total order amount          |
| status        | Enum   | Order lifecycle status      |
| paymentMethod | Enum   | Payment method              |
| notes         | String | Additional notes            |

Order item structure:

```text
{
  productId,
  productName,
  quantity,
  price,
  subtotal
}
```

Methods:

* `calculateTotal()`
* `recalculateTotal()`

---

## Customer

| Field      | Type   | Description          |
| ---------- | ------ | -------------------- |
| customerId | String | `C001`, `C002`, etc. |
| name       | String | Customer name        |
| phone      | String | Unique phone number  |
| email      | String | Optional email       |
| address    | String | Optional address     |

Static method:

```text
findOrCreateByPhone()
```

---

## Vendor

| Field            | Type   | Description           |
| ---------------- | ------ | --------------------- |
| vendorId         | String | Unique vendor ID      |
| name             | String | Vendor name           |
| email            | String | Email                 |
| phone            | String | Phone                 |
| address          | String | Address               |
| productsSupplied | Number | Products supplied     |
| totalPurchases   | Number | Total purchases       |
| rating           | Number | Rating from 0–5       |
| status           | Enum   | `active` / `inactive` |

---

## Stock Movement

| Field        | Type     | Description                 |
| ------------ | -------- | --------------------------- |
| product      | ObjectId | Product reference           |
| movementType | Enum     | `In` / `Out` / `Adjustment` |
| quantity     | Number   | Movement quantity           |
| reason       | String   | Audit reason                |

---

# 🔌 REST API

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require:

```text
Authorization: Bearer <token>
```

---

## 🔐 Authentication

| Method | Endpoint               | Auth | Description          |
| ------ | ---------------------- | ---- | -------------------- |
| POST   | `/auth/signup`         | ❌    | Create admin account |
| POST   | `/auth/login`          | ❌    | Login                |
| GET    | `/auth/me`             | ✅    | Get current user     |
| PUT    | `/auth/profile`        | ✅    | Update profile       |
| PUT    | `/auth/password`       | ✅    | Change password      |
| PUT    | `/auth/profile/images` | ✅    | Upload shop images   |

---

## 📦 Products

| Method | Endpoint                     | Auth |
| ------ | ---------------------------- | ---- |
| POST   | `/products`                  | ✅    |
| GET    | `/products`                  | ✅    |
| GET    | `/products/:id`              | ✅    |
| PUT    | `/products/:id`              | ✅    |
| DELETE | `/products/:id`              | ✅    |
| GET    | `/products/alerts/low-stock` | ✅    |
| GET    | `/products/stats/overview`   | ✅    |

---

## 🛒 Orders

| Method | Endpoint                 | Auth |
| ------ | ------------------------ | ---- |
| POST   | `/orders`                | ✅    |
| GET    | `/orders`                | ✅    |
| GET    | `/orders/:id`            | ✅    |
| PUT    | `/orders/:id`            | ✅    |
| DELETE | `/orders/:id`            | ✅    |
| GET    | `/orders/stats/overview` | ✅    |

---

## 📦 Stock Movements

| Method | Endpoint                 | Auth |
| ------ | ------------------------ | ---- |
| POST   | `/stock-movements`       | ✅    |
| GET    | `/stock-movements`       | ✅    |
| GET    | `/stock-movements/:id`   | ✅    |
| GET    | `/stock-movements/stats` | ✅    |

---

## 🚚 Vendors

| Method | Endpoint         | Auth |
| ------ | ---------------- | ---- |
| POST   | `/vendors`       | ✅    |
| GET    | `/vendors`       | ✅    |
| GET    | `/vendors/:id`   | ✅    |
| PUT    | `/vendors/:id`   | ✅    |
| DELETE | `/vendors/:id`   | ✅    |
| GET    | `/vendors/stats` | ✅    |

---

## 👥 Customers

| Method | Endpoint                    | Auth |
| ------ | --------------------------- | ---- |
| GET    | `/customers`                | ✅    |
| GET    | `/customers/:id`            | ✅    |
| DELETE | `/customers/:id`            | ✅    |
| GET    | `/customers/stats/overview` | ✅    |

---

## 📊 Dashboard

| Method | Endpoint                           | Auth |
| ------ | ---------------------------------- | ---- |
| GET    | `/dashboard/overview`              | ✅    |
| GET    | `/dashboard/kpi`                   | ✅    |
| GET    | `/dashboard/revenue-trend`         | ✅    |
| GET    | `/dashboard/orders-by-status`      | ✅    |
| GET    | `/dashboard/top-products`          | ✅    |
| GET    | `/dashboard/category-distribution` | ✅    |

---

## 📈 Reports

| Method | Endpoint                               | Auth |
| ------ | -------------------------------------- | ---- |
| GET    | `/reports/sales?range=`                | ✅    |
| GET    | `/reports/inventory`                   | ✅    |
| GET    | `/reports/customers?range=`            | ✅    |
| GET    | `/reports/vendors`                     | ✅    |
| GET    | `/reports/sales-trend?range=`          | ✅    |
| GET    | `/reports/orders-by-month?range=`      | ✅    |
| GET    | `/reports/export?type=&format=&range=` | ✅    |

Supported report ranges:

```text
today
week
month
quarter
year
all
```

Supported export formats:

```text
csv
json
```

---

## ❤️ Health Check

| Method | Endpoint  | Auth |
| ------ | --------- | ---- |
| GET    | `/health` | ❌    |

---

# 🚀 Getting Started

## Prerequisites

Before running the application, make sure you have:

* **Node.js 18 or higher**
* **MongoDB**
* **npm** or **pnpm**
* **Windows 10/11** for building the Windows installer

MongoDB should be available at:

```text
mongodb://localhost:27017
```

Or configure a remote MongoDB connection in `.env`.

---

## 1. Clone & Install Dependencies

```powershell
cd p:\electron\Shop_Backup\Shop-main

npm install
```

Install backend dependencies:

```powershell
cd backend

npm install
```

---

## 2. Configure Environment Variables

Copy:

```text
backend/.env.example
```

to:

```text
backend/.env
```

Configure:

```ini
MONGODB_URI=mongodb://localhost:27017/shop_management

JWT_SECRET=your_jwt_secret_key_here

ADMIN_KEY=ADMIN2026

PORT=5000

NODE_ENV=development
```

> ⚠️ Change `JWT_SECRET` and `ADMIN_KEY` before using the application in production.

---

## 3. Start MongoDB

If MongoDB is installed as a Windows service:

```powershell
net start MongoDB
```

Or run MongoDB using Docker:

```powershell
docker run -d -p 27017:27017 --name shop-mongo mongo
```

---

## 4. Run the Application

From the project root:

```powershell
npm run dev
```

This starts:

```text
Vite
└── http://localhost:5173

Express API
└── http://localhost:5000

Electron
└── Loads the React application
```

---

## 5. Build the Frontend

```powershell
npm run build
```

The production frontend is generated inside:

```text
dist/
```

---

## 6. Build Windows Installer

```powershell
npm run dist:win
```

The output will be available inside:

```text
release/
```

Typical output:

```text
Shop Management System Setup 0.0.1.exe
win-unpacked/
└── Shop Management System.exe
```

---

# 🔐 Authentication & Security

## JWT Authentication

The application uses JWT authentication.

Login flow:

```text
User Login
    │
    ▼
POST /auth/login
    │
    ▼
JWT Token Generated
    │
    ▼
Stored in localStorage
    │
    ▼
Axios Interceptor
    │
    ▼
Authorization: Bearer <token>
```

Tokens expire after **7 days**.

Unauthorized `401` responses automatically clear authentication storage and redirect the user to the login page.

---

## Password Security

Passwords are protected using:

* `bcryptjs`
* Salt rounds: `10`
* Password field configured with `select:false`

Passwords are never returned through normal user JSON responses.

---

## Admin Key Protection

Signup requires an Admin Key:

```text
ADMIN_KEY=ADMIN2026
```

This prevents unauthorized users from creating accounts.

The default key should be changed before production deployment.

---

## Electron Security

Electron is configured with:

```text
nodeIntegration: false
contextIsolation: true
```

The preload script currently provides version injection only.

No IPC bridge is currently used. The frontend communicates with the backend through HTTP.

---

## CORS

The backend currently allows all origins:

```javascript
app.use(cors())
```

For production deployment, CORS should be restricted to trusted origins.

---

## File Upload Security

Uploaded files are stored in:

```text
backend/uploads/
```

and served through:

```text
/uploads
```

Recommended production improvements include:

* File type validation
* File size limits
* Image format restrictions
* Virus/malware scanning

---

# 📦 Packaging & Distribution

The application is packaged using **electron-builder**.

The Electron configuration includes:

```json
{
  "appId": "com.shop.management",
  "productName": "Shop Management System",
  "directories": {
    "output": "release"
  },
  "files": [
    "dist/**/*",
    "electron/**/*",
    "backend/**/*",
    "package.json"
  ],
  "asar": true,
  "asarUnpack": [
    "backend/**/*"
  ],
  "win": {
    "target": "nsis"
  }
}
```

### Why `asarUnpack`?

The Express backend is started as a child Node.js process.

Since files inside an `.asar` archive cannot be accessed normally by `child_process`, the backend must be unpacked to:

```text
resources/app.asar.unpacked/backend/
```

This allows Electron to launch:

```text
backend/server.js
```

as a separate Node.js child process.

---

## Production Backend Logs

Backend logs are handled by Electron.

### Standard Output

Forwarded to the Electron console.

### Standard Error

Stored in:

```text
backend-stderr.log
```

### Backend Errors

Stored in:

```text
backend-error.log
```

These files are located inside Electron's application user-data directory.

---

# 🧠 Key Design Decisions

### 1. Hash Router

The application uses React Router's `createHashRouter()`.

This is important because the production Electron application loads the React frontend using:

```text
file://
```

Hash-based routing avoids routing problems that can occur with `BrowserRouter`.

---

### 2. Single Admin Architecture

The current system is designed for a single-shop, single-admin environment.

The admin key protects account creation, while:

```text
isAdmin = true
```

is used by default.

There is currently no multi-user RBAC system.

---

### 3. Customer Identification by Phone

Customers are automatically created during order creation.

The system uses the customer's normalized phone number to:

* Find an existing customer
* Create a new customer if none exists
* Update customer information when necessary

This allows the cashier to create an order without manually registering the customer first.

---

### 4. Automatic Short IDs

Orders and customers use human-readable IDs:

```text
ORD-001
ORD-002
ORD-003
```

and:

```text
C001
C002
C003
```

These IDs are generated using regex matching and `padStart()`.

The current implementation is suitable for a low-volume single-shop application but is not fully race-safe for high-concurrency or horizontally scaled environments.

---

### 5. Dashboard Service Layer

Dashboard functionality uses a dedicated service layer.

The controller delegates data aggregation to:

```text
backend/modules/dashboard/dashboard.service.js
```

Multiple dashboard queries are executed in parallel using:

```javascript
Promise.all()
```

This keeps dashboard controllers lightweight and improves organization.

---

### 6. Hardware Acceleration Disabled

Electron hardware acceleration is disabled using:

```javascript
app.disableHardwareAcceleration()
```

This helps prevent white-screen and rendering issues on certain Windows GPU and driver configurations.

---

### 7. Backend as a Child Process

The Express backend runs as a child Node.js process managed by Electron.

This approach allows the backend to:

* Run inside the packaged desktop application
* Run independently for debugging
* Be deployed separately if needed

The backend can also be started independently using:

```powershell
cd backend
npm start
```

---

# 🛠️ Troubleshooting

## MongoDB Connection Error

Make sure MongoDB is running:

```powershell
net start MongoDB
```

Verify the connection string in:

```text
backend/.env
```

Example:

```ini
MONGODB_URI=mongodb://localhost:27017/shop_management
```

---

## Backend Not Starting

Check that port `5000` is available.

You can also start the backend separately:

```powershell
cd backend
npm start
```

---

## Frontend Not Loading

Make sure Vite is running on:

```text
http://localhost:5173
```

Then verify:

```powershell
npm run dev
```

---

## Electron White Screen

The project disables hardware acceleration to prevent certain Windows GPU-related rendering issues.

If the issue continues:

1. Rebuild the frontend.
2. Delete the `dist/` directory.
3. Run `npm run build`.
4. Restart Electron.
5. Check the Electron console for errors.

---

## API Authentication Errors

If API requests return `401 Unauthorized`:

1. Log in again.
2. Check the JWT token in browser local storage.
3. Verify `JWT_SECRET` is configured correctly.
4. Make sure the Axios interceptor is attaching the token.

---

## Production Backend Not Starting

For packaged applications, verify that the backend is correctly unpacked under:

```text
resources/app.asar.unpacked/backend/
```

Also check:

```text
backend-stderr.log
backend-error.log
```

for backend startup errors.

---

# 📄 License

This project is intended for shop management and retail business operations.

---

## 👨‍💻 Project Summary

**Shop Management System** combines a modern React interface with a Node.js REST API and MongoDB database, packaged as a Windows desktop application using Electron.

It provides a complete workflow for:

```text
Shop Onboarding
      ↓
Product Management
      ↓
Inventory Tracking
      ↓
Order Processing
      ↓
Customer Management
      ↓
Vendor Management
      ↓
Stock Movement Tracking
      ↓
Reports & Analytics
      ↓
CSV / JSON Export
```

The architecture is designed to provide a practical foundation for small-to-medium retail businesses while keeping the frontend, backend, database, and desktop layers modular and maintainable.
