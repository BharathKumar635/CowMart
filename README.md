# CowMart

**CowMart** is a MERN stack rural dairy farming and livestock e-commerce platform that connects farmers with veterinary medicines, animal feed products, and order management tools.

---

## Tech Stack

**Frontend (`client/`)**
- React 18 (`react`, `react-dom`)
- Vite 5
- React Router DOM 6
- Lucide React icons
- Modular CSS with custom design tokens

**Backend (`server/`)**
- Node.js & Express.js
- MongoDB & Mongoose
- CORS & `dotenv`

---

## Project Structure

```text
CowMart/
├── client/
│   ├── public/images/
│   │   ├── medicines/          # Local veterinary medicine product images
│   │   ├── milk-products/      # Local fresh dairy & milk product images
│   │   └── products/           # Local animal feed product images
│   ├── src/
│   │   ├── assets/             # Homepage illustrations (villages, doc-cow, farm-cow)
│   │   ├── components/         # Navbar, Sidebar, Layout, HeroSection, HealthcareSection, FarmingSection, Footer
│   │   ├── context/            # CartContext & toast notifications
│   │   ├── pages/              # HomePage, MedicinesPage, ProductsPage, MilkProductsPage, OrdersPage, PlaceholderPage
│   │   ├── services/           # Fetch API wrapper (api.js)
│   │   ├── styles/             # Design tokens (variables.css)
│   │   ├── App.jsx             # React Router configuration
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Proxies /api requests to backend port 5055
│
├── server/
│   ├── config/db.js            # MongoDB connection with SRV DNS fallback
│   ├── controllers/            # catalogController, cartController, orderController
│   ├── models/                 # Medicine, Product, MilkProduct, Cart, Order Mongoose schemas
│   ├── routes/                 # medicineRoutes, productRoutes, milkProductRoutes, cartRoutes, orderRoutes
│   ├── seed/seedData.js        # Idempotent seed script for medicines, feed products & milk products
│   ├── utils/catalogModels.js  # Shared category-to-model resolver
│   ├── .env.example
│   ├── index.js                # Express server & route registration
│   └── package.json
│
├── docs/screenshots/           # Application screenshots for documentation
├── .gitignore
└── README.md
```

---

## Features

- **Homepage & Navigation Shell**: Fixed top navigation bar (`CowMart`, `Milk Products`, `My Orders` with pending cart count badge, `My Diary Details`, and `My Account` in the right corner), fixed left sidebar (`Home`, `Medicines`, `Products`) with responsive mobile drawer, hero banner, veterinary healthcare section, dairy farming section, and footer.
- **Veterinary Medicines (`/medicines`)**: Live search by medicine name, uniform 3-column desktop card grid displaying medicine image, name, brand, company, manufacturing date, expiry date, price, and **Add to Cart** (disabled when out of stock).
- **Animal Feed Products (`/products`)**: Live search by product name, uniform 3-column desktop card grid displaying product image, name, company, number of cages, available quantity, price, and **Add to Cart**.
- **Milk Products (`/milk-products`)**: Live search by item name, uniform 3-column desktop card grid displaying fresh dairy product image, item name, pack size, expiry date, cost, and **Add to Cart**.
- **My Diary Details (`/diary-details`) & My Account (`/account`)**: Placeholder pages wired in React Router for upcoming farm diary logging and farmer account settings.
- **Cart & My Orders (`/orders`)**:
  - Pending cart items stored in MongoDB (`GET/POST/PUT/DELETE /api/cart`) without deducting inventory until checkout.
  - Quantity adjustment and item removal directly on the **My Orders** page.
  - **Order Now** executes an atomic MongoDB transaction (`POST /api/orders`) that validates stock, prevents overselling and duplicate order submissions (`clientRequestId`), decrements inventory, clears pending cart items, and records the placed order with status `Placed`.

---

## Application Architecture

CowMart follows a three-tier **MERN** client–server architecture:

```text
React + Vite Client (http://localhost:5173)
  ├── React Router DOM (Pages & Layout Shell)
  ├── CartContext + API Service (client/src/services/api.js)
  └── Vite Dev Proxy (/api/* ──► http://localhost:5055)
          │
          ▼
Express.js REST API (http://localhost:5055)
  ├── Routes: /api/medicines, /api/products, /api/milk-products, /api/cart, /api/orders
  ├── Controllers: catalogController, cartController, orderController
  └── Shared Resolver: utils/catalogModels.js
          │
          ▼
MongoDB Atlas via Mongoose (db: dairynest)
  ├── Catalog Collections: medicines, products, milkproducts
  ├── Cart Collection: carts (pending items without deducting stock)
  └── Order Collection: orders (placed orders with atomic stock deduction)
```

1. **Frontend Layer (`client/`)**: Renders the persistent `Navbar`, `Sidebar`, and page routes inside `Layout`. `CartContext` synchronizes cart state with MongoDB and triggers toast notifications when items are added.
2. **Backend Layer (`server/`)**: Exposes REST endpoints via Express, validates payloads and inventory limits, and isolates shared catalog CRUD and category-to-model lookups.
3. **Database & Transaction Safety (`MongoDB` + `Mongoose`)**: Adding items to the cart never reduces stock. When **Order Now** is clicked, `orderController.placeOrder` runs a MongoDB transaction (`session.withTransaction`) using atomic conditional updates (`availableQuantity >= quantity`) and a unique `clientRequestId` to prevent overselling and duplicate orders.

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
| Health | `GET` | `/api/health` | API health check |
| Medicines | `GET` | `/api/medicines` | List medicines (supports `?search=`) |
| Medicines | `GET` | `/api/medicines/:id` | Get a medicine by ID |
| Medicines | `POST` | `/api/medicines` | Create a medicine |
| Medicines | `PUT` | `/api/medicines/:id` | Update a medicine |
| Medicines | `DELETE` | `/api/medicines/:id` | Delete a medicine |
| Products | `GET` | `/api/products` | List products (supports `?search=`) |
| Products | `GET` | `/api/products/:id` | Get a product by ID |
| Products | `POST` | `/api/products` | Create a product |
| Products | `PUT` | `/api/products/:id` | Update a product |
| Products | `DELETE` | `/api/products/:id` | Delete a product |
| Milk Products | `GET` | `/api/milk-products` | List milk products (supports `?search=`) |
| Milk Products | `GET` | `/api/milk-products/:id` | Get a milk product by ID |
| Milk Products | `POST` | `/api/milk-products` | Create a milk product |
| Milk Products | `PUT` | `/api/milk-products/:id` | Update a milk product |
| Milk Products | `DELETE` | `/api/milk-products/:id` | Delete a milk product |
| Cart | `GET` | `/api/cart` | Get pending cart items and totals |
| Cart | `POST` | `/api/cart` | Add an item or increment quantity |
| Cart | `PUT` | `/api/cart/:itemId` | Update item quantity |
| Cart | `DELETE` | `/api/cart/:itemId` | Remove item from cart |
| Orders | `GET` | `/api/orders` | List placed orders (newest first) |
| Orders | `POST` | `/api/orders` | Place order, update inventory atomically, and clear cart |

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

## Getting Started

### 1. Install Dependencies

```powershell
# Backend dependencies
cd server
npm install

# Frontend dependencies
cd ..\client
npm install
```

### 2. Configure Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5055
CLIENT_ORIGIN=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
```

### 3. Seed Initial Catalog Data

```powershell
cd server
npm run seed
```

### 4. Run the Application

Start the backend server (runs on port `5055` by default):

```powershell
cd server
npm run dev
```

In a separate terminal, start the Vite frontend dev server (runs on `http://localhost:5173` and proxies `/api` to `http://localhost:5055`):

```powershell
cd client
npm run dev
```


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

