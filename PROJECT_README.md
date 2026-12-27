# CrystalValet Car Wash - Next.js + Puck Editor

A modern, secure Next.js application with Puck visual editor for managing pages and blog posts, integrated with a Laravel backend API.

## 🏗 Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Next.js 16    │────▶│  Laravel API v1  │────▶│   MySQL/SQLite  │
│   React 19      │◀────│  Sanctum Auth    │◀────│   Database      │
│   Puck Editor   │     │  REST API        │     │                 │
│   Tailwind CSS  │     │                  │     │                 │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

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
│   ├── (public)/             # Public routes
│   │   ├── [...slug]/        # Dynamic pages
│   │   └── page.tsx          # Home page
│   ├── blogs/                # Blog routes
│   │   ├── [slug]/           # Blog post detail
│   │   └── page.tsx          # Blog listing
│   └── components/           # App components
├── components/
│   ├── puck/                 # Puck editor components
│   │   ├── HeroSlider/
│   │   ├── ServicesSection/
│   │   ├── PricingSection/
│   │   ├── TestimonialSection/
│   │   ├── BookingSection/
│   │   └── ...
│   ├── admin/                # Admin UI components
│   └── ui/                   # Base UI components
├── lib/
│   ├── api/
│   │   ├── client.ts         # Axios API client
│   │   ├── endpoints/        # API endpoint modules
│   │   └── types/            # TypeScript types
│   ├── puck/
│   │   ├── config.ts         # Puck configuration
│   │   └── types.ts          # Puck types
│   ├── auth/
│   │   └── guards.ts         # Auth guards
│   └── utils/
│       ├── helpers.ts        # Utility functions
│       └── validators.ts     # Zod schemas
├── hooks/
│   ├── useAuth.ts            # Authentication hook
│   └── useApi.ts             # API hook
├── stores/
│   └── auth-store.ts         # Zustand auth store
└── config/
    └── site.ts               # Site configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Laravel backend running (see Laravel repository)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env.local
   ```

3. **Update environment variables:**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

5. **Open browser:**
   - Website: http://localhost:3000
   - Admin: http://localhost:3000/login

## 🎨 Puck Editor Components

### Available Blocks

| Component | Description | Use Case |
|-----------|-------------|----------|
| `HeroSlider` | Full-width hero with slides | Homepage hero |
| `ServicesSection` | Services grid/list | Service showcase |
| `PricingSection` | Pricing tables | Price display |
| `TestimonialSection` | Customer reviews | Social proof |
| `BookingSection` | Booking CTA | Conversion |
| `VideoSection` | Video embed | Media content |
| `BrandsSection` | Logo grid | Partners/brands |
| `DiscountBanner` | Promotional banner | Offers |
| `PremiumServices` | Featured services | Premium offerings |
| `DryCleaningSection` | Service items | Special services |
| `ProductsSection` | Product grid | Product showcase |
| `ContentBlock` | Rich text | Text content |
| `ImageBlock` | Image display | Media |
| `CTABlock` | Call-to-action | Conversion |
| `DividerBlock` | Section divider | Layout |
| `SpacingBlock` | Vertical spacing | Layout |

### Using Puck Components

```typescript
// In your page component
import { PuckRenderer } from "@/components/puck/PuckRenderer";

export default function Page({ data }) {
  return (
    <div>
      <PuckRenderer data={data} />
    </div>
  );
}
```

## 🔐 Authentication

### Admin Access

1. Navigate to `/login`
2. Use credentials:
   - Email: `admin@example.com`
   - Password: `password`

### Permission System

The app uses Laravel's permission system:

| Permission | Description |
|------------|-------------|
| `super-admin` | Full access |
| `admin` | Admin access |
| `posts.manage` | Manage blog posts |
| `pages.manage` | Manage pages |

### Protected Routes

- `/admin/*` - Requires authentication
- `/admin/pages/*` - Requires `pages.manage` permission
- `/admin/posts/*` - Requires `posts.manage` permission

## 📡 API Integration

### API Client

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

### Available Endpoints

- **Auth**: `login`, `logout`, `me`
- **Pages**: `adminGetPages`, `adminGetPage`, `createPage`, `updatePage`, `deletePage`
- **Posts**: `getPosts`, `getPostBySlug`, `adminGetPosts`, `createPost`, `updatePost`, `deletePost`
- **Sites**: `getSites`, `getSite`, `getTimeSlots`
- **Checkout**: `getValetPreview`, `calculate`, `getVoucherPreview`
- **Orders**: `createValetOrder`, `createVoucherOrder`, `getOrderStatus`

## 🎯 Key Features

### ✅ Content Management

- Visual drag-and-drop editor (Puck)
- Page creation/editing
- Blog post creation/editing
- SEO meta fields
- Social media meta fields
- Draft/Published status

### ✅ Security

- Laravel Sanctum authentication
- Token-based API access
- Automatic token refresh
- Route protection
- Permission-based access control
- XSS prevention
- CSRF protection

### ✅ SEO

- Dynamic meta tags
- Open Graph tags
- Twitter Cards
- Schema.org markup
- Sitemap generation ready
- robots.txt ready

### ✅ Performance

- Server-side rendering (SSR)
- Static generation support
- Image optimization
- Code splitting
- Lazy loading

## 🛠 Development

### Build Commands

```bash
# Development
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Lint
npm run lint
```

### Adding New Puck Components

1. **Create component folder:**
   ```bash
   components/puck/MyComponent/
   ```

2. **Create config.tsx:**
   ```typescript
   import { ComponentConfig } from "@measured/puck";

   export const MyComponentConfig: ComponentConfig<Props> = {
     fields: { /* ... */ },
     defaultProps: { /* ... */ },
     render: (props) => <MyComponent {...props} />
   };
   ```

3. **Add to Puck config:**
   ```typescript
   // lib/puck/config.ts
   import { MyComponentConfig } from "@/components/puck/MyComponent/config";

   export const puckConfig = {
     components: {
       MyComponent: MyComponentConfig,
       // ...
     }
   };
   ```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Laravel API URL | `http://localhost:8000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | Site URL | `http://localhost:3000` |
| `NODE_ENV` | Environment | `development` |

## 🔒 Security Best Practices

1. **Never commit `.env.local`** - Contains sensitive credentials
2. **Use HTTPS in production** - Encrypt all traffic
3. **Enable CORS properly** - Restrict API access
4. **Validate all inputs** - Both client and server-side
5. **Sanitize HTML content** - Prevent XSS attacks
6. **Use secure cookies** - For session management
7. **Implement rate limiting** - Prevent abuse

## 📦 Dependencies

### Core

- `next` - React framework
- `react` - UI library
- `@measured/puck` - Visual editor
- `tailwindcss` - Styling

### API & State

- `axios` - HTTP client
- `zustand` - State management

### Forms & Validation

- `react-hook-form` - Form handling
- `zod` - Schema validation
- `@hookform/resolvers` - Zod resolver

### Utilities

- `date-fns` - Date formatting
- `clsx` + `tailwind-merge` - Class management

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📄 License

Private - All rights reserved

## 📞 Support

For issues or questions, contact the development team.
