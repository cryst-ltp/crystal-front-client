# Layout (Header/Footer) Integration Guide

Next.js integration with Laravel CrystalValet API for Header/Footer layout management using Puck editor.

---

## Overview

The Laravel backend stores header and footer content as JSON in the `settings` table. The Next.js frontend can:
1. **Fetch** layout data to render on the site
2. **Edit** layout using Puck editor via admin panel

---

## Architecture

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│  Laravel Admin  │────────▶│   Laravel API   │◀────────│  Next.js Puck   │
│  (Settings UI)  │         │  (/api/v1/...)  │         │    Editor       │
└────────┬────────┘         └────────┬────────┘         └─────────────────┘
         │                            │
         │ GET /api/v1/layout         │
         │ (public endpoint)          │
         ▼                            ▼
┌─────────────────────────────────────────────────────┐
│           Next.js Frontend (Site)                   │
│  - Fetch header_content & footer_content           │
│  - Render using Puck or custom components           │
└─────────────────────────────────────────────────────┘
```

---

## API Endpoints

### Base URL
```
/api/v1
```

### Authentication
- **Public endpoints**: No authentication required
- **Write endpoints**: Bearer token required (Sanctum)

---

### Get Layout Data (Public)

**Endpoint:** `GET /api/v1/layout`

**URL:** `http://localhost:8000/api/v1/layout`

**Response (200):**
```typescript
interface LayoutResponse {
  message: string;
  data: {
    header: {
      id: number;
      key: string;
      group: string;
      type: string;
      value: string;  // JSON string
      is_public: boolean;
    } | null;
    footer: {
      id: number;
      key: string;
      group: string;
      type: string;
      value: string;  // JSON string
      is_public: boolean;
    } | null;
  };
}
```

**Example Request:**
```typescript
const response = await fetch('http://localhost:8000/api/v1/layout');
const data = await response.json();

const headerContent = JSON.parse(data.data.header?.value || '{}');
const footerContent = JSON.parse(data.data.footer?.value || '{}');
```

---

### Alternative: Get Layout via Public Settings

The header and footer content are also included in the public settings endpoint since they have `is_public: true`:

**Endpoint:** `GET /api/v1/settings/public`

**Response (200):**
```typescript
interface SettingsResponse {
  message: string;
  data: {
    settings: {
      // ... other settings
      header_content: Record<string, any>;  // Parsed JSON
      footer_content: Record<string, any>;  // Parsed JSON
    };
  };
}
```

---

### Update Header Content (Authenticated)

**Endpoint:** `PUT /api/v1/layout/header`

**URL:** `http://localhost:8000/api/v1/layout/header`

**Headers:**
```
Authorization: Bearer {laravel_token}
Content-Type: application/json
```

**Request Body:**
```typescript
interface UpdateHeaderRequest {
  content: Record<string, any>;  // Puck editor data (JSON object)
}
```

**Response (200):**
```typescript
interface UpdateLayoutResponse {
  message: string;
  data: {
    setting: {
      id: number;
      key: string;
      value: string;
      // ...
    };
  };
}
```

**Example:**
```typescript
const response = await fetch('http://localhost:8000/api/v1/layout/header', {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    content: {
      // Puck data structure
      root: { props: { ... } },
      content: [ ... ],
    }
  }),
});
```

---

### Update Footer Content (Authenticated)

**Endpoint:** `PUT /api/v1/layout/footer`

**URL:** `http://localhost:8000/api/v1/layout/footer`

**Headers:**
```
Authorization: Bearer {laravel_token}
Content-Type: application/json
```

**Request Body:**
```typescript
interface UpdateFooterRequest {
  content: Record<string, any>;  // Puck editor data (JSON object)
}
```

---

## Laravel Admin Integration

### Settings Page

The Laravel admin has a "Layout" tab in Settings that provides links to edit header/footer:

**URL:** `http://localhost:8000/admin/settings` → Click "Layout" tab

The Layout tab provides two buttons:
- **Edit Header** - Opens Puck editor for header
- **Edit Footer** - Opens Puck editor for footer

### Editor URL Format

The generated URLs follow this pattern:
```
http://localhost:3000/editor?mode=layout&type=header&content={encoded_json}
```

**Query Parameters:**
| Parameter | Description | Example |
|-----------|-------------|---------|
| `mode` | Editor mode (always `layout`) | `layout` |
| `type` | Layout type | `header` or `footer` |
| `content` | Current layout data (URL-encoded JSON) | `%7B%22root%22%3A...` |

---

## Next.js Implementation

### Fetching Layout Data

```typescript
// lib/layout.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export async function getLayoutData() {
  const response = await fetch(`${API_BASE_URL}/layout`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
  });

  if (!response.ok) {
    throw new Error('Failed to fetch layout data');
  }

  const data = await response.json();

  return {
    header: data.data.header ? JSON.parse(data.data.header.value) : null,
    footer: data.data.footer ? JSON.parse(data.data.footer.value) : null,
  };
}
```

### Using in Pages

```tsx
// app/layout.tsx
import { getLayoutData } from '@/lib/layout';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { header, footer } = await getLayoutData();

  return (
    <html>
      <body>
        {/* Render Header */}
        {header && <Header data={header} />}

        {children}

        {/* Render Footer */}
        {footer && <Footer data={footer} />}
      </body>
    </html>
  );
}
```

### Puck Editor Integration

When building the Puck editor for layout editing:

```tsx
// app/editor/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Puck } from '@puck/react';

export default function EditorPage() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');        // 'layout'
  const type = searchParams.get('type');         // 'header' or 'footer'
  const contentParam = searchParams.get('content'); // JSON string

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    if (contentParam) {
      try {
        setData(JSON.parse(decodeURIComponent(contentParam)));
      } catch (e) {
        console.error('Failed to parse content:', e);
      }
    }
  }, [contentParam]);

  const handlePublish = async (publishedData: any) => {
    // Save to Laravel API
    const endpoint = type === 'header'
      ? '/api/v1/layout/header'
      : '/api/v1/layout/footer';

    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        // Include auth token
      },
      body: JSON.stringify({ content: publishedData }),
    });

    if (!response.ok) {
      throw new Error('Failed to save layout');
    }

    return await response.json();
  };

  if (mode !== 'layout') {
    return <div>Invalid mode</div>;
  }

  return (
    <div style={{ height: '100vh' }}>
      <Puck
        data={data}
        onPublish={handlePublish}
        // Add custom components for header/footer
        components={/* your custom components */}
      />
    </div>
  );
}
```

---

## Configuration

### Laravel `.env`

```env
# CMS Editor URL (Next.js)
CMS_EDITOR_BASE_URL=http://localhost:3000
```

### Next.js `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

---

## Permissions

| Action | Required Role |
|--------|---------------|
| Update Header | `super-admin` \| `admin` |
| Update Footer | `super-admin` \| `admin` |

---

## Settings Table Schema

| Key | Group | Type | Public | Description |
|-----|-------|------|--------|-------------|
| `header_content` | `layout` | `json` | ✅ | Header Puck data |
| `footer_content` | `layout` | `json` | ✅ | Footer Puck data |

Both are stored in the `settings` table with:
- `type`: `json`
- `group`: `layout`
- `is_public`: `true`

---

## Error Handling

### Common Errors

| Status | Message | Solution |
|--------|---------|----------|
| 401 | Unauthenticated | Include Bearer token in request |
| 403 | Unauthorized | User lacks permission |
| 404 | Setting not found | Run SettingsSeeder |
| 422 | Validation error | Check request body format |

---

## Development Flow

1. **Frontend (Next.js)**: User clicks "Edit Header" in Laravel admin
2. **Redirect**: Opens Next.js Puck editor with existing content
3. **Edit**: User modifies header/footer in Puck
4. **Save**: Puck calls `PUT /api/v1/layout/header` or `PUT /api/v1/layout/footer`
5. **Live Site**: Next.js fetches updated data from `GET /api/v1/layout`

---

## Testing with cURL

```bash
# Get layout (public)
curl http://localhost:8000/api/v1/layout

# Update header (requires token)
curl -X PUT http://localhost:8000/api/v1/layout/header \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"content": {"root": {"props": {}}}}'
```