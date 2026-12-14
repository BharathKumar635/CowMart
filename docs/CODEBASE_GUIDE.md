# CowMart Codebase Guide

This guide explains how **CowMart** works in simple, plain English. It is written to help a beginner developer understand every folder, trace data from the React UI to MongoDB, and explain the architecture clearly in an interview.

---

## 1. Overall Project Architecture

CowMart is a **MERN** stack e-commerce application split into two independent apps inside one repository:

- **Frontend (`client/`)**: Built with React and Vite. It renders the user interface (homepage, catalog pages, cart badge, and orders page) in the browser on `http://localhost:5173`.
- **Backend (`server/`)**: Built with Node.js and Express.js. It runs on `http://localhost:5055`, validates incoming requests, protects stock levels, and talks to MongoDB.
- **Database (MongoDB Atlas via Mongoose)**: Stores 5 collections inside the `dairynest` database: `medicines`, `products`, `milkproducts`, `carts`, and `orders`.

```text
Browser (React UI) ──► client/src/services/api.js ──► Vite Proxy (/api)
        ──► server/index.js ──► Express Routes & Controllers
        ──► Mongoose Models ──► MongoDB Atlas (dairynest)
```

---

## 2. Purpose of Each Important Folder

### Root Level
- `client/` — All React frontend code, stylesheets, Vite config, and local product images.
- `server/` — All Express backend code, Mongoose models, API routes, and seed scripts.
- `docs/` — Documentation and application screenshots (`docs/screenshots/` and this guide).

### Inside `client/src/`
- `assets/` — Homepage illustrations (`villages.webp`, `doc-cow.webp`, `farm-cow.webp`) bundled by Vite.
- `components/` — Reusable UI building blocks (`Navbar`, `Sidebar`, `Layout`, `HeroSection`, `HealthcareSection`, `FarmingSection`, `Footer`).
- `constants/` — Shared navigation link definitions (`navigation.js`) so Navbar, Sidebar, and Footer stay consistent.
- `context/` — Global React state (`CartContext.jsx`) for pending cart items and toast notifications.
- `hooks/` — Reusable React hooks (`useCatalog.js`) shared by the three catalog pages.
- `pages/` — Full page components (`HomePage`, `MedicinesPage`, `ProductsPage`, `MilkProductsPage`, `OrdersPage`, `PlaceholderPage`).
- `services/` — Centralized HTTP helper (`api.js`) that calls the backend `/api/*` endpoints.
- `styles/` — Shared CSS design tokens (`variables.css`) and shared card styling (`featureCard.css`).

### Inside `server/`
- `config/` — Database connection logic (`db.js`).
- `models/` — Mongoose schemas defining the shape and validation rules of each MongoDB collection.
- `routes/` — Express routers mapping URL paths (like `/api/medicines`) to controller functions.
- `controllers/` — Business logic for catalog CRUD, cart updates, and atomic order placement.
- `utils/` — Shared helper (`catalogModels.js`) mapping category names (`medicine`, `product`, `milk-product`) to Mongoose models.
- `seed/` — Idempotent seed script (`seedData.js`) that populates initial medicines, feed products, and milk products.

---

## 3. Purpose of Important Frontend Files

- **`client/vite.config.js`**: Configures Vite and proxies any `/api` request from `http://localhost:5173` to `http://localhost:5055` during local development.
- **`client/src/main.jsx`**: Mounts `<App />` into `<div id="root">` in `index.html`.
- **`client/src/App.jsx`**: Wraps the app in `CartProvider` and `BrowserRouter`, then maps routes (`/`, `/medicines`, `/products`, `/milk-products`, `/orders`, `/diary-details`, `/account`) inside the shared `Layout`.
- **`client/src/components/Layout/Layout.jsx`**: Renders the fixed `Navbar`, `Sidebar`, main `<Outlet />` page area, and `Footer`, while managing the mobile sidebar open/close state.
- **`client/src/constants/navigation.js`**: Exports `PRIMARY_NAV_ITEMS` (sidebar links) and `SECONDARY_NAV_ITEMS` (top navbar links) from one single source of truth.
- **`client/src/context/CartContext.jsx`**: Loads the saved cart on startup (`refreshCart`), exposes `addToCart`, `updateQuantity`, `removeItem`, and `clearCartLocal`, and displays success/error toast popups (`showToast`).
- **`client/src/hooks/useCatalog.js`**: Shared hook `useCatalog(fetchFn, category)` used by `MedicinesPage`, `ProductsPage`, and `MilkProductsPage` to manage search text, loading state, error handling, and **Add to Cart** clicks.
- **`client/src/services/api.js`**: Contains `request(path, options)` and small typed functions (`fetchMedicines`, `fetchProducts`, `fetchMilkProducts`, `fetchCart`, `addCartItem`, `updateCartItemQty`, `removeCartItemById`, `fetchOrders`, `createOrder`).
- **`client/src/pages/OrdersPage.jsx`**: Displays **Pending Cart Items** (with `+`/`-` quantity buttons, delete button, and **Order Now** button) separately from **Placed Orders**.

---

## 4. Purpose of Important Backend Files

- **`server/index.js`**: Loads `.env` with `dotenv.config()`, configures `cors` and `express.json()`, mounts `/api/health`, `/api/medicines`, `/api/products`, `/api/milk-products`, `/api/cart`, and `/api/orders`, handles unknown `/api/*` routes with JSON 404, connects to MongoDB via `connectDB()`, and calls `app.listen(PORT)`.
- **`server/config/db.js`**: Exports `connectDB()`, which reads `process.env.MONGO_URI`, targets the `dairynest` database, and falls back to public DNS servers (`8.8.8.8`, `1.1.1.1`) if local DNS blocks `mongodb+srv://` SRV lookups.
- **`server/models/`**:
  - `Medicine.js` — Veterinary medicine schema (`name`, `brand`, `company`, `manufacturingDate`, `expiryDate`, `price`, `image`, `availableQuantity`).
  - `Product.js` — Animal feed schema (`name`, `company`, `numberOfCages`, `availableQuantity`, `price`, `image`).
  - `MilkProduct.js` — Dairy item schema (`name`, `quantityLabel`, `price`, `expiryDate`, `image`, `availableQuantity`).
  - `Cart.js` — Stores pending `items` (`itemId`, `name`, `image`, `category`, `price`, `quantity`) under `cartKey: 'default'`.
  - `Order.js` — Stores placed orders (`items`, `orderDate`, `totalAmount`, `status`, and unique `clientRequestId`).
- **`server/utils/catalogModels.js`**: Exports `getCatalogModel(category)` so both `cartController.js` and `orderController.js` resolve `'medicine'`, `'product'`, or `'milk-product'` without repeating `if/else` logic.
- **`server/controllers/catalogController.js`**: Factory function `createCatalogController(Model, label)` returning `getAll` (with case-insensitive regex search), `getById`, `create`, `update`, and `remove` for all three catalog types.
- **`server/controllers/cartController.js`**: Implements `getCart`, `addToCart`, `updateCartItem`, and `removeCartItem` with stock checks (`availableQuantity`).
- **`server/controllers/orderController.js`**: Implements `getOrders` and `placeOrder` using MongoDB transactions (`session.withTransaction`) to prevent overselling and duplicate orders.
- **`server/seed/seedData.js`**: Uses `updateOne({ name }, { $setOnInsert: item }, { upsert: true })` so running `npm run seed` populates initial records without duplicating them on repeat runs.

---

## 5. How React Communicates with Express

1. A React component or hook calls a helper in `client/src/services/api.js`, such as `fetchMedicines(search)` or `addCartItem(...)`.
2. That helper calls `request('/api/...')` using the browser's `fetch()` API with `Content-Type: application/json`.
3. In local development, `client/vite.config.js` intercepts `/api/*` requests and forwards them to `http://localhost:5055` (the Express backend). In production, `VITE_API_URL` is prepended if configured.
4. `request()` parses the JSON response. If `res.ok` is `false`, it throws an `Error` carrying `status` and `message` so the UI can display a helpful message.

---

## 6. How Express Communicates with MongoDB

1. On startup, `server/index.js` calls `connectDB()` from `server/config/db.js`, which opens a Mongoose connection pool using `MONGO_URI` from `server/.env`.
2. When an Express route matches (for example `GET /api/medicines` in `server/routes/medicineRoutes.js`), it calls the controller function (e.g. `controller.getAll` in `catalogController.js`).
3. The controller runs Mongoose queries (`Model.find`, `Model.findById`, `Model.findOneAndUpdate`, `cart.save()`, `Order.create`) against MongoDB Atlas.
4. Mongoose validates data against the schema rules (required fields, minimum `0` prices/quantities, allowed categories) before writing to MongoDB, then returns plain JS/JSON documents for `res.json(...)`.

---

## 7. How Product Data Is Displayed (Step by Step)

Example using **Veterinary Medicines** (`MedicinesPage.jsx` — `ProductsPage.jsx` and `MilkProductsPage.jsx` follow the exact same pattern):

1. When the user visits `/medicines`, `App.jsx` renders `MedicinesPage`.
2. `MedicinesPage` calls `useCatalog(fetchMedicines, 'medicine')` from `client/src/hooks/useCatalog.js`.
3. `useCatalog` runs a `useEffect` whenever `search` changes and calls `fetchMedicines(search)` in `client/src/services/api.js`.
4. `fetchMedicines` sends `GET /api/medicines` (or `GET /api/medicines?search=...`).
5. Express routes this through `medicineRoutes.js` to `getAll` in `catalogController.js`, which queries `Medicine.find(filter).sort({ createdAt: 1 })` in MongoDB and returns the JSON array.
6. `useCatalog` stores the array in `items` and sets `loading` to `false`.
7. `MedicinesPage` maps over `medicines` and renders uniform `.catalog-card` elements displaying the local image (`/images/medicines/...`), name, brand, company, manufacturing date, expiry date, price, and the **Add to Cart** button.

---

## 8. How Add to Cart Works (Step by Step)

1. The user clicks **Add to Cart** on a card in `MedicinesPage`, `ProductsPage`, or `MilkProductsPage`.
2. The page calls `handleAddToCart(item)` from `useCatalog.js`, which checks `item.availableQuantity <= 0` and invokes `addToCart({ itemId: item._id, category, quantity: 1 })` in `CartContext.jsx`.
3. `CartContext` calls `addCartItem` in `api.js`, sending `POST /api/cart`.
4. `cartRoutes.js` forwards the request to `addToCart` in `server/controllers/cartController.js`.
5. `addToCart`:
   - Validates `itemId`, `category`, and `quantity`.
   - Looks up the item in MongoDB via `getCatalogModel(category).findById(itemId)`.
   - Rejects the request if `availableQuantity <= 0` or if `currentCartQty + qty > availableQuantity`.
   - Loads or creates the `'default'` `Cart` document (`getOrCreateDefaultCart()`).
   - Either increments the existing item's quantity (`findCartItemIndex`) or pushes a new item object (`itemId`, `name`, `image`, `category`, `price`, `quantity`).
   - Saves the cart **without deducting inventory** and returns `{ message, cart }`.
6. `CartContext` updates `cart` state (which immediately updates the badge on **My Orders** in `Navbar.jsx`) and calls `showToast(res.message, 'success')`.

---

## 9. How Order Placement Works (Step by Step)

1. The user navigates to `/orders`, where `OrdersPage.jsx` displays `cart.items` under **Pending Cart Items** and fetches past orders via `fetchOrders()` (`GET /api/orders`).
2. The user can adjust quantities (`handleQtyChange` → `PUT /api/cart/:itemId`) or remove items (`handleRemove` → `DELETE /api/cart/:itemId`).
3. When the user clicks **Order Now**, `handleOrderNow` in `OrdersPage.jsx`:
   - Generates a unique `clientRequestId` (`generateRequestId()`), disables the button (`placingOrder = true`), and calls `createOrder(requestId)` (`POST /api/orders`).
4. On the backend, `placeOrder` in `server/controllers/orderController.js`:
   - Checks if an order with `clientRequestId` already exists (`Order.findOne({ clientRequestId })`). If so, returns `409 Conflict` to block duplicate orders.
   - Starts a MongoDB transaction (`session.withTransaction`):
     - Reads the `'default'` `Cart` inside the transaction.
     - For each item, resolves its model (`getCatalogModel`) and runs an atomic conditional update:
       `Model.findOneAndUpdate({ _id: cartItem.itemId, availableQuantity: { $gte: cartItem.quantity } }, { $inc: { availableQuantity: -cartItem.quantity } }, { new: true, session })`.
     - If any item lacks sufficient stock, throws `OrderError(409, ...)`, which automatically **rolls back** all earlier stock deductions in the transaction.
     - Computes `totalAmount` using the authoritative database prices and creates a new `Order` document with `status: 'Placed'`.
     - Empties `cart.items = []` and saves `cart` inside the same transaction.
5. `OrdersPage.jsx` receives `201 Created`, sets `confirmedOrder` (showing the green confirmation banner), calls `clearCartLocal()`, and reloads **Placed Orders** via `loadOrders()`.

---

## 10. Complete End-to-End Application Flow (Summary)

1. **Startup**: `server/index.js` loads `.env`, connects Mongoose to MongoDB (`connectDB`), and listens on port `5055`. `client/` serves the React app via Vite on port `5173`.
2. **Navigation**: `Navbar`, `Sidebar`, and `App.jsx` let the user switch smoothly between Home, Medicines, Products, Milk Products, and My Orders without full page reloads.
3. **Catalog & Search**: `useCatalog` + `api.js` fetch live MongoDB records through Express `catalogController.js`.
4. **Pending Cart**: `CartContext` + `cartController.js` persist pending items in MongoDB's `carts` collection while keeping catalog stock untouched.
5. **Checkout**: `OrdersPage` + `orderController.js` validate stock inside a MongoDB transaction, deduct `availableQuantity`, prevent duplicate submissions with `clientRequestId`, clear the cart, and save the confirmed order in `orders`.
