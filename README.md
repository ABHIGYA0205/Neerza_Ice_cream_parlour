# Neerza Amul Ice Cream Parlour 🍦

A modern, mobile-first e-commerce website for Neerza Amul Ice Cream Parlour — a local dairy and ice cream shop in Mansarovar, Jaipur.

## 🌟 Features

### Customer Features
- 📱 **Mobile-first design** inspired by Blinkit/Zepto
- 🔍 **Product search & filter** by category, price, availability
- 🛒 **Cart** with live price calculation
- 💬 **WhatsApp ordering** — generates formatted order message
- ❤️ **Wishlist** (saved in localStorage)
- ⭐ **Customer reviews**
- 📍 **Store info & map**

### Admin Dashboard
- 📊 Dashboard with stats & alerts
- 📦 Product CRUD management
- 📁 Category management
- 🖼️ Banner management
- 📈 One On/Off switch per product (no stock counting)
- 🔐 JWT authentication

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React, Tailwind CSS v4 |
| Animations | Framer Motion |
| Backend | Express.js, Node.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Images | Cloudinary (with local fallback) |

## 📁 Project Structure

```
├── frontend/          # Next.js app (port 3000)
│   ├── src/app/       # Pages (App Router)
│   ├── src/components # React components
│   ├── src/context    # Cart, Wishlist, Auth contexts
│   ├── src/lib        # API client, WhatsApp utils
│   └── public/images  # Product images
│
├── backend/           # Express.js API (port 5000)
│   ├── src/models     # MongoDB schemas
│   ├── src/routes     # REST API endpoints
│   ├── src/controllers
│   └── src/middleware  # Auth, upload, error handling
│
└── Project2/          # Original static site (preserved)
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Frontend

```bash
cd frontend
npm install
npm run dev          # → http://localhost:3000
```

### Backend

```bash
cd backend
cp .env.example .env  # Edit with your MongoDB URI
npm install
npm run seed          # Seed database with sample data
npm run dev           # → http://localhost:5000
```

## 📱 WhatsApp Ordering Flow

1. Customer browses & adds products to cart
2. Clicks "Order on WhatsApp"
3. Enters name & phone number
4. App generates formatted order message
5. Opens WhatsApp with pre-filled message to store number
6. The order is also saved in Admin → Orders, and sent to the shop's phones on Telegram
7. Store confirms order via WhatsApp

## 🔔 Phone alerts (Telegram)

1. In Telegram, message **@BotFather**, send `/newbot` and copy the token it gives you
2. Set `TELEGRAM_BOT_TOKEN` on the backend server (never commit it) and deploy
3. Open your bot in Telegram and tap **Start**
4. In Admin → Phone alerts, tap **Find my phone** and choose your name

## 👤 Customer sign-in (optional)

Customers can order as guests. If they sign in with Google they also see their orders, can order
again in one tap and keep their wishlist on every phone. Customers are stored apart from admins.

The Google client ID is in `frontend/src/lib/store.js` and `backend/src/config/env.js`. It is not
a secret, but both must match. `NEXT_PUBLIC_GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_ID` override them.

The admin page isn't linked anywhere public. Set `ADMIN_EMAILS` on the backend to the owner's Google
email (commas for more than one), and **My account** shows them an **Admin** button. It is only a
link: the admin password is still needed. The page is always at `/admin`.

If the website's address changes, add the new one in Google Cloud under the client's
**Authorized JavaScript origins**. For development, also add `http://localhost` and
`http://localhost:3000`.

## 🔎 Google

`/sitemap.xml` and `/robots.txt` are made automatically. To verify the site in Google Search
Console, set `GOOGLE_SITE_VERIFICATION` on the frontend host and redeploy. If the address
changes, update `url` in `frontend/src/lib/store.js`.

## 🎨 Design System

| Color | Hex | Usage |
|-------|-----|-------|
| Amul Red | `#ED1C24` | CTAs, accents |
| Cream | `#FFF8E7` | Page backgrounds |
| Sky Blue | `#87CEEB` | Secondary accents |
| Light Yellow | `#FFFDE7` | Highlights |

## 📄 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/products | — | List products |
| GET | /api/products/:id | — | Get product |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Delete product |
| GET | /api/categories | — | List categories |
| POST | /api/auth/login | — | Admin login |
| POST | /api/account/google | — | Customer sign-in with Google |
| GET | /api/account/orders | Customer | The customer's own orders |
| PATCH | /api/account/wishlist | Customer | Save wishlist changes |
| DELETE | /api/account | Customer | Delete the account |
| GET | /api/analytics/dashboard | Admin | Dashboard stats |

## 🔮 Future Roadmap

- [ ] Online payments (UPI/Cards)
- [ ] Delivery tracking
- [ ] Push notifications
- [ ] Subscription milk delivery
- [ ] Rider management

## 📞 Contact

**Neerza Amul Ice Cream Parlour**
- 📍 Shop 69/396, Madhyam Marg, Mansarovar, Jaipur
- 📱 +91 82095 24367
- 📧 neerzicecreamparlour@gmail.com
- 📸 [@neerzaamulicecream](https://instagram.com/neerzaamulicecream)

## Amul range and pickup availability

The storefront combines the shop's existing inventory with an Amul range in `frontend/src/data/catalog.js`. Products without a shop price can be requested. They can be browsed, searched and saved. Existing inventory records take precedence when their category, name and relevant pack size match the range entry. To sell an enquiry item, add it through the existing admin product form with its actual price and pack size.

Every listing shows an Amul image. Product photos are sourced from the existing shop, [Amul Shop](https://shop.amul.com/en), [Amul Organic](https://amulorganic.org), Amul's published catalogs, and Sursagar Dairy's [ice cream](https://www.sursagardairy.com/Product/Category?categoryId=1) and [dairy](https://www.sursagardairy.com/Product/Category?categoryId=3) catalogs. Product cards and detail pages label category photography as “Amul range photo” when the listing has no verified product-specific image. The shop confirms availability and pack sizes. The homepage links directly to the shop's Google listing for reviews.

Set `NEXT_PUBLIC_API_URL` to the backend's `/api` URL in Vercel. The frontend requests `/api` through its existing Next.js rewrite. A WhatsApp checkout opens a prefilled pickup request and keeps the cart available while the customer sends it and waits for the shop's confirmation.
