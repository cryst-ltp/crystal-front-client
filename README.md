# CrystalValet Car Wash

A modern, secure Next.js 16 application with Puck visual editor for managing pages and blog posts, integrated with a Laravel backend API.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Puck Editor](https://img.shields.io/badge/Puck-0.20-purple?logo=figma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)

## 🏗 Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Next.js 16    │────▶│  Laravel API v1  │────▶│   MySQL/SQLite  │
│   React 19      │◀────│  Sanctum Auth    │◀────│   Database      │
│   Puck Editor   │     │  REST API        │     │                 │
│   Tailwind CSS  │     │                  │     │                 │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

## ✨ Features

- **Visual Page Builder** - Drag-and-drop editor with Puck
- **Blog Management** - Create and manage blog posts
- **Laravel Integration** - Secure API with Sanctum authentication
- **Permission System** - Role-based access control
- **SEO Optimized** - Meta tags, Open Graph, Schema.org
- **Responsive Design** - Mobile-first with Tailwind CSS
- **Type Safe** - Full TypeScript support

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Laravel backend running

### Installation

1. **Clone and install:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env.local
   ```

3. **Update `.env.local`:**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

5. **Open browser:**
   - Website: [http://localhost:3000](http://localhost:3000)
   - Admin Login: [http://localhost:3000/login](http://localhost:3000/login)

## 📁 Project Structure

```
crystalvalet-car-wash/
├── app/
│   ├── (admin)/              # Admin routes (protected)
│   │   ├── admin/
│   │   │   ├── dashboard/    # Admin dashboard
│   │   │   ├── pages/        # Pages management
│   │   │   └── posts/        # Posts management
│   │   └── login/            # Admin login
│   ├── (builder)/            # Puck builder routes
│   ├── (public)/             # Public routes
│   │   ├── [...slug]/        # Dynamic pages
│   │   └── page.tsx          # Home page
│   ├── blogs/                # Blog routes
│   └── components/           # App components
├── components/
│   ├── puck/                 # Puck editor components
│   ├── admin/                # Admin UI components
│   └── ui/                   # Base UI components
├── lib/
│   ├── api/                  # API client & endpoints
│   ├── puck/                 # Puck configuration
│   ├── auth/                 # Auth guards
│   └── utils/                # Helpers & validators
├── hooks/                    # Custom React hooks
├── stores/                   # Zustand state stores
└── config/                   # App configuration
```

## 🎨 Puck Editor Components

| Component | Description |
|-----------|-------------|
| `HeroSlider` | Full-width hero slider |
| `ServicesSection` | Services grid/listing |
| `PricingSection` | Pricing tables |
| `TestimonialSection` | Customer reviews |
| `BookingSection` | Booking CTA |
| `VideoSection` | Video embed |
| `BrandsSection` | Logo grid |
| `DiscountBanner` | Promotional banner |
| `PremiumServices` | Featured services |
| `ProductsSection` | Product grid |
| `ContentBlock` | Rich text content |
| `ImageBlock` | Image display |
| `CTABlock` | Call-to-action |

## 🔐 Authentication

### Default Admin Credentials

| Email | Password |
|-------|----------|
| `admin@example.com` | `password` |

### Permissions

| Permission | Description |
|------------|-------------|
| `super-admin` | Full access |
| `admin` | Admin access |
| `posts.manage` | Manage blog posts |
| `pages.manage` | Manage pages |

## 📡 API Integration

```typescript
import { pagesApi, postsApi, authApi } from "@/lib/api/endpoints";

// Get pages
const pages = await pagesApi.adminGetPages();

// Create post
const post = await postsApi.createPost({
  title: "My Post",
  slug: "my-post",
  content: "...",
  status: "published"
});

// Login
const auth = await authApi.login({
  email: "admin@example.com",
  password: "password",
  device_name: "Web"
});
```

## 🛠 Development

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production
npm run start

# Lint code
npm run lint
```

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [QUICK_START.md](./QUICK_START.md) | Laravel + Puck integration guide |
| [LARAVEL_INTEGRATION.md](./LARAVEL_INTEGRATION.md) | Detailed Laravel setup |
| [PUCK_IMPLEMENTATION.md](./PUCK_IMPLEMENTATION.md) | Puck components guide |
| [POST_BUILDER_GUIDE.md](./POST_BUILDER_GUIDE.md) | Blog post builder |
| [PROJECT_README.md](./PROJECT_README.md) | Full project documentation |

## 📦 Dependencies

### Core
- `next` ^16.1.1
- `react` ^19.2.3
- `@measured/puck` ^0.20.2
- `tailwindcss` ^4

### API & State
- `axios` ^1.11.6
- `zustand` ^5.0.11

### Forms & Validation
- `react-hook-form` ^7.71.2
- `zod` ^4.3.6

### Utilities
- `lucide-react` ^0.562.0
- `react-icons` ^5.5.0
- `date-fns` ^4.1.0
- `clsx` + `tailwind-merge`

## 🔒 Security Best Practices

1. Never commit `.env.local` - Contains sensitive credentials
2. Use HTTPS in production
3. Enable CORS properly in Laravel
4. Validate all inputs (client & server-side)
5. Sanitize HTML content to prevent XSS
6. Implement rate limiting

## 📄 License

Private - All rights reserved

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

---

Built with [Next.js 16](https://nextjs.org) and [Puck Editor](https://github.com/measuredco/puck)
# crystal-front-client
