# CowMart

**CowMart** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) dairy farming and livestock e-commerce platform. It helps rural dairy farmers browse and order essential **veterinary medicines**, **animal feed products**, and **fresh milk products**, while keeping track of pending cart items and placed orders in one place.

---

## Features and Functionality

- **Homepage & Navigation Shell**:
  - **Top Navigation Bar**: Features the **CowMart** logo on the left and quick links to **Milk Products**, **My Orders** (with a live pending-item badge), **My Diary Details**, and **My Account** in the right corner.
  - **Left Sidebar**: Fixed navigation for **Home**, **Medicines**, and **Products** (collapses into a slide-out drawer on mobile and tablet screens).
  - **Homepage Sections**: Hero banner (*"Everything Your Livestock Needs, All in One Place."*), Veterinary Healthcare section, Dairy Farming section, and Footer.
- **Veterinary Medicines (`/medicines`)**:
  - Live search bar that filters medicines dynamically by name while typing.
  - Uniform 3-column desktop card grid showing medicine image, name, brand, company, manufacturing date, expiry date, price (`₹`), and an **Add to Cart** button (automatically disabled if out of stock).
- **Animal Feed Products (`/products`)**:
  - Live search bar that filters feed products dynamically by name.
  - Uniform 3-column desktop card grid showing product image, name, company, number of cages, available quantity, price (`₹`), and **Add to Cart**.
- **Milk Products (`/milk-products`)**:
  - Live search bar for fresh dairy items (*Fresh Cow Milk*, *Dairy Butter*, *Fresh Paneer*, *Fresh Curd*, *Pure Cow Ghee*).
  - Uniform 3-column desktop card grid showing item image, item name, pack size, expiry date, cost (`₹`), and **Add to Cart**.
- **Cart & My Orders (`/orders`)**:
  - **Pending Cart Items**: Stored in MongoDB (`GET/POST/PUT/DELETE /api/cart`) without reducing inventory when items are added to the cart. Users can adjust quantities or remove items directly on the page.
  - **Order Now (Atomic Checkout)**: Validates available stock, deducts inventory inside a MongoDB transaction (`POST /api/orders`), prevents overselling and duplicate order submissions (`clientRequestId`), clears the pending cart, and records the order under **Placed Orders** with status `Placed`.
- **Upcoming Sections (`/diary-details`, `/account`)**:
  - Clean placeholder pages wired into React Router for **My Diary Details** and **My Account**.

---

## Technologies Used

### Frontend (`client/`)
- **React.js (v18)** — Component-based user interface and state management (`CartContext`)
- **Vite (v5)** — Fast development server with `/api` proxy and production bundler
- **React Router DOM (v6)** — Client-side navigation across all pages
- **Lucide React** — Clean vector icons for navigation, search, cart, and status banners
- **CSS** — Modular component stylesheets with shared design tokens (`variables.css`)

### Backend (`server/`)
- **Node.js & Express.js** — REST API server, routing, and error-handling middleware
- **MongoDB & Mongoose** — Cloud database (MongoDB Atlas) with schema validation and atomic transactions
- **CORS & dotenv** — Cross-origin support and environment variable configuration

---

## Application Architecture

CowMart uses a clean three-tier **MERN** architecture where the React frontend communicates with the Express backend over REST APIs, and the backend manages all reads, writes, and inventory transactions in MongoDB:

```text
┌────────────────────────────────────────────────────────────────────┐
│  1. FRONTEND (client/ — React + Vite on http://localhost:5173)     │
│     • Layout Shell: Navbar + Sidebar + Footer                      │
│     • Pages: Home, Medicines, Products, Milk Products, My Orders   │
│     • State: CartContext syncs cart items & shows toast alerts     │
│     • API Client: client/src/services/api.js                       │
│     • Dev Proxy: /api/* requests forwarded to localhost:5055       │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ HTTP / JSON (/api/*)
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│  2. BACKEND (server/ — Node.js + Express on http://localhost:5055) │
│     • Routes: /api/medicines, /api/products, /api/milk-products,   │
│               /api/cart, /api/orders, /api/health                  │
│     • Controllers: catalogController, cartController,              │
│                    orderController                                 │
│     • Shared Helper: utils/catalogModels.js (maps category→model)  │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │ Mongoose ODM
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│  3. DATABASE (MongoDB Atlas — database: dairynest)                 │
│     • Catalog Collections: medicines, products, milkproducts       │
│     • Pending Cart: carts (stores added items; stock unchanged)    │
│     • Confirmed Orders: orders (atomic stock check & deduction)    │
└────────────────────────────────────────────────────────────────────┘
```

### How Data Flows During an Order
1. **Browsing & Searching**: Each catalog page queries `/api/medicines`, `/api/products`, or `/api/milk-products` (with optional `?search=...`).
2. **Adding to Cart**: Clicking **Add to Cart** sends `POST /api/cart`. The server checks stock availability and saves/increments the item in MongoDB's `carts` collection **without reducing stock**.
3. **Placing an Order**: Clicking **Order Now** sends `POST /api/orders` with a unique `clientRequestId`. Inside a MongoDB transaction (`session.withTransaction`), the backend verifies `availableQuantity >= quantity` for every item, decrements inventory atomically, creates the order with status `Placed`, and clears the cart.

---

## Project Structure

```text
CowMart/
├── client/                     # React + Vite frontend application
│   ├── public/images/
│   │   ├── medicines/          # Local veterinary medicine images
│   │   ├── milk-products/      # Local fresh milk product images
│   │   └── products/           # Local animal feed product images
│   ├── src/
│   │   ├── assets/             # Homepage illustrations (villages, doc-cow, farm-cow)
│   │   ├── components/         # Navbar, Sidebar, Layout, Hero, Healthcare, Farming, Footer
│   │   ├── context/            # CartContext & toast notifications
│   │   ├── pages/              # HomePage, MedicinesPage, ProductsPage, MilkProductsPage, OrdersPage
│   │   ├── services/           # Fetch API wrapper (api.js)
│   │   ├── styles/             # Color & spacing design tokens (variables.css)
│   │   ├── App.jsx             # React Router routes
│   │   └── main.jsx            # App entry point
│   ├── package.json
│   └── vite.config.js          # Configures /api proxy to http://localhost:5055
│
├── server/                     # Node.js + Express backend application
│   ├── config/db.js            # MongoDB connection helper (with SRV DNS fallback)
│   ├── controllers/            # Route handlers for catalog, cart, and orders
│   ├── models/                 # Mongoose schemas (Medicine, Product, MilkProduct, Cart, Order)
│   ├── routes/                 # Express routers mounted under /api/*
│   ├── seed/seedData.js        # Idempotent script to populate initial catalog items
│   ├── utils/catalogModels.js  # Maps category ('medicine' | 'product' | 'milk-product') to Model
│   ├── .env.example            # Template for environment variables
│   ├── index.js                # Express app setup and server startup
│   └── package.json
│
├── docs/screenshots/           # Screenshots displayed in this README
├── .gitignore
└── README.md
```

---

## Database Models (`server/models/`)

- **Medicine**: `name` (unique), `brand`, `company`, `manufacturingDate`, `expiryDate`, `price`, `image`, `availableQuantity`
- **Product**: `name` (unique), `company`, `numberOfCages`, `availableQuantity`, `price`, `image`
- **MilkProduct**: `name` (unique), `quantityLabel`, `price`, `expiryDate`, `image`, `availableQuantity`
- **Cart**: `cartKey`, `items` (`itemId`, `name`, `image`, `category` [`medicine` | `product` | `milk-product`], `price`, `quantity`)
- **Order**: `items` (`itemId`, `name`, `image`, `category` [`medicine` | `product` | `milk-product`], `unitPrice`, `quantity`, `totalPrice`), `orderDate`, `totalAmount`, `status` (`Pending` | `Placed`), `clientRequestId`

---

## API Endpoints

| Resource | Method | Endpoint | Description |
| --- | --- | --- | --- |
| Health | `GET` | `/api/health` | Check if the backend API is running |
| Medicines | `GET` | `/api/medicines` | List medicines (supports `?search=`) |
| Medicines | `GET` | `/api/medicines/:id` | Get a single medicine by ID |
| Medicines | `POST` | `/api/medicines` | Create a new medicine |
| Medicines | `PUT` | `/api/medicines/:id` | Update a medicine |
| Medicines | `DELETE` | `/api/medicines/:id` | Delete a medicine |
| Products | `GET` | `/api/products` | List feed products (supports `?search=`) |
| Products | `GET` | `/api/products/:id` | Get a single feed product by ID |
| Products | `POST` | `/api/products` | Create a new feed product |
| Products | `PUT` | `/api/products/:id` | Update a feed product |
| Products | `DELETE` | `/api/products/:id` | Delete a feed product |
| Milk Products | `GET` | `/api/milk-products` | List milk products (supports `?search=`) |
| Milk Products | `GET` | `/api/milk-products/:id` | Get a single milk product by ID |
| Milk Products | `POST` | `/api/milk-products` | Create a new milk product |
| Milk Products | `PUT` | `/api/milk-products/:id` | Update a milk product |
| Milk Products | `DELETE` | `/api/milk-products/:id` | Delete a milk product |
| Cart | `GET` | `/api/cart` | Get pending cart items and total amount |
| Cart | `POST` | `/api/cart` | Add an item or increment its quantity |
| Cart | `PUT` | `/api/cart/:itemId` | Update an item's quantity in the cart |
| Cart | `DELETE` | `/api/cart/:itemId` | Remove an item from the cart |
| Orders | `GET` | `/api/orders` | List all placed orders (newest first) |
| Orders | `POST` | `/api/orders` | Place order, deduct stock atomically, and clear cart |

---

## Setup and Installation Instructions

### Prerequisites
- **Node.js** (v18 or higher recommended) and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the Repository
```powershell
git clone https://github.com/BharathKumar635/CowMart.git
cd CowMart
```

### 2. Install Backend and Frontend Dependencies
```powershell
# Install backend packages (express, mongoose, cors, dotenv)
cd server
npm install

# Install frontend packages (react, react-dom, react-router-dom, lucide-react, vite)
cd ..\client
npm install
```

### 3. Configure Environment Variables
Create a `.env` file inside the `server/` folder (you can copy `server/.env.example`):

```env
# Port on which the Express backend server listens
PORT=5055

# Allowed frontend URL for CORS (matches Vite dev server default)
CLIENT_ORIGIN=http://localhost:5173

# MongoDB connection string (MongoDB Atlas or local MongoDB)
MONGO_URI=your_mongodb_connection_string
```

### 4. Seed Initial Data into MongoDB
Run the seed script once to insert the 5 veterinary medicines, 5 animal feed products, and 5 milk products (safe to re-run without creating duplicates):

```powershell
# Run from the server/ directory
cd server
npm run seed
```

---

## Instructions to Run the Application

You need **two terminals** running at the same time (one for the backend API and one for the frontend UI):

### Terminal 1 — Start the Backend Server
```powershell
# Navigate to server/ and start Express with auto-reload
cd server
npm run dev
```
Expected output:
```text
MongoDB connected: dairynest
CowMart server running on port 5055
```

### Terminal 2 — Start the Frontend Development Server
```powershell
# Navigate to client/ and start Vite
cd client
npm run dev
```
Open the URL shown in the terminal (usually **`http://localhost:5173`**) in your browser. All `/api/*` calls from the frontend are automatically proxied to `http://localhost:5055`.

### Optional — Build Frontend for Production
```powershell
# Generates optimized static files in client/dist/
cd client
npm run build
```

---

## Screenshots & Demonstration

### Short Demonstration Flow
1. Start on the **Homepage** (`/`) and navigate via the left sidebar (**Medicines**, **Products**) or top navbar (**Milk Products**, **My Orders**, **My Diary Details**, **My Account**).
2. Search dynamically on **Medicines**, **Products**, or **Milk Products** and click **Add to Cart**—pending items persist in MongoDB and update the **My Orders** badge.
3. Open **My Orders** (`/orders`) to adjust quantities or remove pending items, then click **Order Now** to validate stock, deduct MongoDB inventory atomically, clear the pending cart, and move the order to **Placed Orders**.

### Application Screenshots

#### Homepage
![CowMart Homepage](docs/screenshots/homepage.jpg)

#### Veterinary Medicines
![CowMart Veterinary Medicines](docs/screenshots/medicines.jpg)

#### Animal Feed Products
![CowMart Animal Feed Products](docs/screenshots/products.jpg)

#### Milk Products
![CowMart Milk Products](docs/screenshots/milk-products.jpg)

#### My Orders (Pending Cart & Placed Orders)
![CowMart My Orders](docs/screenshots/my-orders.png)

---

## Code0 Usage During Development

I used Code0 as a development assistant while building CowMart, mainly for backend development, API integration, database connectivity, and debugging.

### 1. Backend API Development
- Used Code0 to create Express.js routes and controllers.
- Checked API requests and responses.
- **Outcome:** Developed the backend API structure.

### 2. MongoDB Integration
- Used Code0 to configure the MongoDB Atlas connection using Mongoose.
- Verified the database connection through server logs.
- **Outcome:** Successfully connected the backend to MongoDB Atlas.

### 3. API Integration
- Used Code0 to connect frontend features with backend APIs.
- Checked how data was sent and received.
- **Outcome:** Integrated frontend and backend functionality.

### 4. Debugging
- Used Code0 to identify server errors, port conflicts, and configuration issues.
- Tested fixes by restarting the server.
- **Outcome:** Identified and addressed backend issues.

### 5. Testing
- Used Code0 to assist with application testing.
- Independently checked server startup, database connectivity, and the frontend production build.
- **Outcome:** Verified successful server startup, database connection, and frontend build.
