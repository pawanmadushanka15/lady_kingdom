# DN Factory — Premium Textile E-Commerce

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) e-commerce website for a textile/fashion shop. Features a premium dark-themed storefront and a comprehensive admin dashboard.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (running locally on port 27017)

### Setup

1. **Seed the database:**
   ```bash
   cd backend
   npm run seed
   ```

2. **Start the backend:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Start the frontend (in another terminal):**
   ```bash
   cd frontend
   npm run dev
   ```

4. Open `http://localhost:3000` in your browser.

### Admin Login
- **Email:** `admin@dnfactory.lk`
- **Password:** `admin123`
- **URL:** `http://localhost:3000/admin/login`

## Features

### Public Storefront
- Home page with hero banner, featured products, categories
- Product listing with search, filters, sort, pagination
- Product detail with image gallery, sizes, colors, stock status
- Shopping cart with quantity controls
- Checkout with auto-calculated totals
- Order confirmation

### Admin Dashboard
- Sales analytics (daily, monthly, total income)
- 7-day sales chart
- Product CRUD with image upload
- Order management with status tracking
- JWT-based authentication

## Tech Stack
- **Frontend:** React 18 + Vite, React Router, Axios, React Icons
- **Backend:** Express.js, Mongoose, JWT, Multer, Bcrypt
- **Database:** MongoDB
- **Design:** Dark theme with gold accents, Inter + Playfair Display fonts
