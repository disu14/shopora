# 🛍️ Shopora — Minimalist E-Commerce Storefront

A full-stack e-commerce application featuring an editorial design system, JWT role-based authentication, real-time product filtering, sliding cart drawer, MongoDB integration, and interactive scroll animations.

---

## ✨ Features & Visual Showcase

### 🌟 Hero Landing Page
*Cinematic hero banner with animated typography, custom glassmorphic header, and floating rotating stamp badge.*

![Hero Section](image/hero-section.png)

---

### 📦 Interactive Product Catalog
*Filter products by category (Footwear, Audio, Accessories, Wearables) with live search and quick-add drawer interactions.*

![Product Catalog](image/product-catalog.png)

---

### 🛒 Slide-Out Shopping Bag Drawer
*Real-time quantity management, subtotal calculation, and seamless persistent local storage cart sync.*

![Cart Drawer](image/cart-drawer.png)

---

### 📬 Brand Values, Newsletter & Footer
*Curated value propositions, email subscription banner, and multi-column navigational footer.*

![Values & Footer](image/values-newsletter-footer.png)

---

## 🚀 Key Features

- **🎨 Modern Design System**: Built with CSS custom properties, frosted glass (`backdrop-filter`), smooth typography scale, and fluid layout.
- **✨ Scroll & Micro-Animations**: Native `IntersectionObserver` scroll-reveal effects, button shimmer, and card elevation hover animations.
- **🔐 Role-Based JWT Auth**: Secure signup/login for Users and Admins.
- **📊 Admin Catalog Management**: Dedicated admin panel in account drawer to publish new products directly to the MongoDB collection.
- **🛒 Persistent Cart**: State synchronization with browser `localStorage` and real-time total calculations.
- **⚡ REST API Backend**: Node.js & Express API connected to MongoDB Atlas / Mongoose.

---

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism, CSS Grid & Flexbox), Modern JavaScript (ES6+).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM) / MongoDB Atlas.
- **Authentication**: JSON Web Tokens (JWT), bcryptjs password hashing.

---

## 🏁 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas database URI (or local MongoDB instance)

### 2. Installation

Clone the repository:
```bash
git clone https://github.com/your-username/shopora.git
cd shopora
```

Install dependencies:
```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory (or copy `.env.example`):
```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 4. Seed Database & Admin Account

Run the seed script to populate sample products and the default admin user:
```bash
npm run seed
```

> **Default Admin Credentials:**
> - **Email**: `admin@shopora.dev`
> - **Password**: `admin123`

### 5. Run the Application

Start the development server:
```bash
npm run dev
```

Open your browser and navigate to `http://localhost:4000`.

---

## 📡 API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | User / Admin login |
| `GET` | `/api/products` | Public | Fetch all catalog products |
| `POST` | `/api/products` | Admin | Create a new product |
| `PATCH` | `/api/products/:id` | Admin | Update product details |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |
| `GET` | `/api/orders` | User/Admin | Get user orders (Admin sees all) |
| `POST` | `/api/orders` | User | Place a new order |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status |

---

## 📁 Project Structure

```
Shopora/
├── image/                     # Screenshots for documentation
│   ├── hero-section.png
│   ├── product-catalog.png
│   ├── cart-drawer.png
│   └── values-newsletter-footer.png
├── public/                    # Frontend client assets
│   ├── index.html             # Main HTML structure
│   ├── style.css              # Custom CSS design system
│   └── app.js                 # Client-side logic & API calls
├── .env                       # Environment configuration
├── .env.example               # Template for env variables
├── package.json               # Dependencies & scripts
├── seed.js                    # Database seeder script
├── server.js                  # Express server & API routes
└── README.md                  # Project documentation
```

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).
