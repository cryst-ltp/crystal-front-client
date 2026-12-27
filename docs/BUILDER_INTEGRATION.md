# Builder Integration Guide

Next.js Builder integration with Laravel CrystalValet API for Page/Post management.

## Builder URLs

### Page Builder

```blade
<!-- Create Page -->
<a href="http://localhost:3000/builder?page=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
   target="_blank" 
   class="btn btn-primary">
   🎨 Create with Puck
</a>

<!-- Edit Page -->
<a href="http://localhost:3000/builder?page={{ $page->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
   target="_blank" 
   class="btn btn-sm btn-secondary">
   ✏️ Edit
</a>
```

### Post Builder

```blade
<!-- Create Post -->
<a href="http://localhost:3000/post-builder?post=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
   target="_blank" 
   class="btn btn-primary">
   ✍️ Create Post
</a>

<!-- Edit Post -->
<a href="http://localhost:3000/post-builder?post={{ $post->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
   target="_blank" 
   class="btn btn-sm btn-secondary">
   ✏️ Edit Post
</a>
```

### URL Pattern Summary

| Builder | Action | URL Pattern |
|---------|--------|-------------|
| Page | Create | `/builder?page=new&token={token}` |
| Page | Edit | `/builder?page={page_id}&token={token}` |
| Post | Create | `/post-builder?post=new&token={token}` |
| Post | Edit | `/post-builder?post={post_id}&token={token}` |

---

## Laravel Blade Component

Create a reusable component for builder links:

```blade
{{-- resources/views/components/builder-link.blade.php --}}
@props([
    'type' => 'page', // 'page' or 'post'
    'mode' => 'create', // 'create' or 'edit'
    'model' => null, // The page/post model instance
    'label' => null, // Optional custom label
    'variant' => 'primary', // 'primary' or 'secondary'
    'size' => 'md', // 'sm' or 'md'
])

@php
    $token = auth()->user()->createToken('builder')->plainTextToken;
    $baseUrl = config('app.frontend_url', 'http://localhost:3000');

    if ($type === 'page') {
        $path = $mode === 'create'
            ? "/builder?page=new&token={$token}"
            : "/builder?page={$model->id}&token={$token}";
        $defaultLabel = $mode === 'create' ? '🎨 Create Page' : '✏️ Edit with Puck';
    } else {
        $path = $mode === 'create'
            ? "/post-builder?post=new&token={$token}"
            : "/post-builder?post={$model->id}&token={$token}";
        $defaultLabel = $mode === 'create' ? '✍️ Create Post' : '✏️ Edit Post';
    }

    $btnClass = match($variant) {
        'secondary' => 'btn-secondary',
        default => 'btn-primary',
    };

    $sizeClass = $size === 'sm' ? 'btn-sm' : '';
@endphp

<a href="{{ $baseUrl }}{{ $path }}"
   target="_blank"
   rel="noopener noreferrer"
   class="btn {{ $btnClass }} {{ $sizeClass }}">
   {{ $label ?? $defaultLabel }}
</a>
```

### Usage Examples

```blade
<!-- Create Page -->
<x-builder-link type="page" mode="create" />

<!-- Edit Page -->
<x-builder-link type="page" mode="edit" :model="$page" />

<!-- Edit Page with custom label -->
<x-builder-link 
    type="page" 
    mode="edit" 
    :model="$page" 
    label="🎨 Edit in Builder"
    variant="secondary"
    size="sm"
/>

<!-- Create Post -->
<x-builder-link type="post" mode="create" />

<!-- Edit Post -->
<x-builder-link type="post" mode="edit" :model="$post" />
```

---

## Laravel Helper Trait

Use the `HasBuilderLinks` trait in your controllers or components:

```php
// app/Http/Controllers/Admin/PageController.php
namespace App\Http\Controllers\Admin;

use App\Support\HasBuilderLinks;

class PageController extends Controller
{
    use HasBuilderLinks;

    public function index()
    {
        $pages = Page::query()->latest()->paginate();
        $createLink = $this->createPageBuilderLink();

        return view('admin.pages.index', compact('pages', 'createLink'));
    }

    public function show(Page $page)
    {
        $editLink = $this->editPageBuilderLink($page->id);

        return view('admin.pages.show', compact('page', 'editLink'));
    }
}
```

```php
// app/Http/Controllers/Admin/PostController.php
namespace App\Http\Controllers\Admin;

use App\Support\HasBuilderLinks;

class PostController extends Controller
{
    use HasBuilderLinks;

    public function index()
    {
        $posts = Post::query()->latest()->paginate();
        $createLink = $this->createPostBuilderLink();

        return view('admin.posts.index', compact('posts', 'createLink'));
    }

    public function show(Post $post)
    {
        $editLink = $this->editPostBuilderLink($post->id);

        return view('admin.posts.show', compact('post', 'editLink'));
    }
}
```

### Usage in Blade

```blade
<!-- Page Builder Links -->
<a href="{{ $createLink }}" target="_blank" class="btn btn-primary">
    🎨 Create Page
</a>

<a href="{{ $editLink }}" target="_blank" class="btn btn-sm btn-secondary">
    ✏️ Edit
</a>

<!-- Post Builder Links -->
<a href="{{ $this->createPostBuilderLink() }}" target="_blank" class="btn btn-primary">
    ✍️ Create Post
</a>

<a href="{{ $this->editPostBuilderLink($post->id) }}" target="_blank" class="btn btn-sm btn-secondary">
    ✏️ Edit Post
</a>
```

---

## Configuration

Add the frontend URL to your `.env` file:

```env
# .env
FRONTEND_URL=http://localhost:3000
```

Then update your `config/app.php`:

```php
// config/app.php
'frontend_url' => env('FRONTEND_URL', 'http://localhost:3000'),
```

This ensures the builder links use the correct URL in all environments.

---

## API Endpoints

### Base URL
```
/api/v1
```

### Authentication
All requests require Bearer token:
```
Authorization: Bearer {laravel_token}
```

---

## Page Management

### Get Page

**Endpoint:** `GET /api/v1/admin/pages/{page}`

**URL:** `http://localhost:8000/api/v1/admin/pages/{page_id}`

**Success Response (200):**
```typescript
interface GetPageResponse {
  message: string;
  data: {
    page: {
      id: number;
      template: string;
      title: string;
      slug: string;
      status: 'draft' | 'published' | 'archived';
      content: string | null;
      extras: Record<string, any> | null;
      published_at: string | null;
      author_id: number;
      editor_id: number;
      seo: {
        title: string | null;
        description: string | null;
        keywords: string | null;
        canonical_url: string | null;
        is_noindex: boolean;
        is_nofollow: boolean;
        schema_markup: Record<string, any> | null;
      };
      social: {
        og_title: string | null;
        og_description: string | null;
        og_image_url: string | null;
      };
      revision_count: number;
      author: {
        id: number;
        name: string;
        email: string;
      };
      created_at: string;
      updated_at: string;
    };
  };
}
```

**Error Responses:**
- `403`: Insufficient permissions
- `404`: Page not found

---

### Create Page

**Endpoint:** `POST /api/v1/admin/pages`

**URL:** `http://localhost:8000/api/v1/admin/pages`

**Request Body:**
```typescript
interface CreatePageRequest {
  template?: string;           // max 80 chars, default: 'default'
  title: string;               // required, max 180 chars
  slug: string;                // required, max 220 chars, must be unique
  status: 'draft' | 'published' | 'archived';  // required
  content?: string;            // nullable
  extras?: Record<string, any>; // nullable object
  published_at?: string;       // ISO 8601 date, nullable
  seo_title?: string;          // max 160 chars
  seo_description?: string;    // max 255 chars
  seo_keywords?: string;
  canonical_url?: string;      // valid URL, max 2048 chars
  og_title?: string;           // max 160 chars
  og_description?: string;     // max 255 chars
  og_image_url?: string;       // valid URL
  is_noindex?: boolean;        // default: false
  is_nofollow?: boolean;       // default: false
  schema_markup?: Record<string, any>;
}
```

**Success Response (201):**
```typescript
interface CreatePageResponse {
  message: string;
  data: {
    page: {
      id: number;
      template: string;
      title: string;
      slug: string;
      status: 'draft' | 'published' | 'archived';
      content: string | null;
      extras: Record<string, any> | null;
      published_at: string | null;
      author_id: number;
      editor_id: number;
      seo: {
        title: string | null;
        description: string | null;
        keywords: string | null;
        canonical_url: string | null;
        is_noindex: boolean;
        is_nofollow: boolean;
        schema_markup: Record<string, any> | null;
      };
      social: {
        og_title: string | null;
        og_description: string | null;
        og_image_url: string | null;
      };
      revision_count: number;
      author: {
        id: number;
        name: string;
        email: string;
      };
      created_at: string;
      updated_at: string;
    };
  };
}
```

**Error Response (422):**
```typescript
interface ValidationErrorResponse {
  message: string;
  errors: {
    title?: string[];
    slug?: string[];
    status?: string[];
    // ... other fields
  };
}
```

---

### Update Page

**Endpoint:** `PUT /api/v1/admin/pages/{page}` or `PATCH /api/v1/admin/pages/{page}`

**URL:** `http://localhost:8000/api/v1/admin/pages/{page_id}`

**Request Body:** (all fields optional)
```typescript
interface UpdatePageRequest {
  template?: string;
  title?: string;
  slug?: string;
  status?: 'draft' | 'published' | 'archived';
  content?: string;
  extras?: Record<string, any>;
  published_at?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, any>;
}
```

**Success Response (200):**
```typescript
interface UpdatePageResponse {
  message: string;
  data: {
    page: {
      // Same structure as CreatePageResponse
    };
  };
}
```

**Error Responses:**
- `403`: Insufficient permissions
- `404`: Page not found
- `422`: Validation errors

---

## Post Management

### Create Post

**Endpoint:** `POST /api/v1/admin/posts`

**URL:** `http://localhost:8000/api/v1/admin/posts`

**Request Body:**
```typescript
interface CreatePostRequest {
  title: string;               // required, max 180 chars
  slug: string;                // required, max 220 chars, must be unique
  status: 'draft' | 'published' | 'archived';  // required
  excerpt?: string;            // nullable
  content?: string;            // nullable
  category_id?: number;        // must exist in categories table
  tag_ids?: number[];          // array of tag IDs
  published_at?: string;       // ISO 8601 date
  featured_image_url?: string; // valid URL
  reading_time_minutes?: number; // 1-300
  seo_title?: string;          // max 160 chars
  seo_description?: string;    // max 255 chars
  seo_keywords?: string;
  canonical_url?: string;      // valid URL
  og_title?: string;           // max 160 chars
  og_description?: string;     // max 255 chars
  og_image_url?: string;       // valid URL
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, any>;
  extras?: Record<string, any>;
}
```

**Success Response (201):**
```typescript
interface CreatePostResponse {
  message: string;
  data: {
    post: {
      id: number;
      title: string;
      slug: string;
      status: 'draft' | 'published' | 'archived';
      excerpt: string | null;
      content: string | null;
      featured_image_url: string | null;
      reading_time_minutes: number | null;
      published_at: string | null;
      seo: {
        title: string | null;
        description: string | null;
        keywords: string | null;
        canonical_url: string | null;
        is_noindex: boolean;
        is_nofollow: boolean;
        schema_markup: Record<string, any> | null;
      };
      social: {
        og_title: string | null;
        og_description: string | null;
        og_image_url: string | null;
      };
      category: {
        id: number;
        name: string;
        slug: string;
      } | null;
      tags: Array<{
        id: number;
        name: string;
        slug: string;
      }>;
      author: {
        id: number;
        name: string;
        email: string;
      };
      created_at: string;
      updated_at: string;
    };
  };
}
```

---

## Post Management

### Get Post

**Endpoint:** `GET /api/v1/admin/posts/{post}`

**URL:** `http://localhost:8000/api/v1/admin/posts/{post_id}`

**Success Response (200):**
```typescript
interface GetPostResponse {
  message: string;
  data: {
    post: {
      id: number;
      title: string;
      slug: string;
      status: 'draft' | 'published' | 'archived';
      excerpt: string | null;
      content: string | null;
      featured_image_url: string | null;
      reading_time_minutes: number | null;
      published_at: string | null;
      seo: {
        title: string | null;
        description: string | null;
        keywords: string | null;
        canonical_url: string | null;
        is_noindex: boolean;
        is_nofollow: boolean;
        schema_markup: Record<string, any> | null;
      };
      social: {
        og_title: string | null;
        og_description: string | null;
        og_image_url: string | null;
      };
      category: {
        id: number;
        name: string;
        slug: string;
      } | null;
      tags: Array<{
        id: number;
        name: string;
        slug: string;
      }>;
      author: {
        id: number;
        name: string;
        email: string;
      };
      created_at: string;
      updated_at: string;
    };
  };
}
```

**Error Responses:**
- `403`: Insufficient permissions
- `404`: Post not found

---

### Update Post

**Endpoint:** `PUT /api/v1/admin/posts/{post}` or `PATCH /api/v1/admin/posts/{post}`

**URL:** `http://localhost:8000/api/v1/admin/posts/{post_id}`

**Request Body:** (all fields optional)
```typescript
interface UpdatePostRequest {
  title?: string;
  slug?: string;
  status?: 'draft' | 'published' | 'archived';
  excerpt?: string;
  content?: string;
  category_id?: number;
  tag_ids?: number[];
  published_at?: string;
  featured_image_url?: string;
  reading_time_minutes?: number;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, any>;
  extras?: Record<string, any>;
}
```

**Success Response (200):**
```typescript
interface UpdatePostResponse {
  message: string;
  data: {
    post: {
      // Same structure as CreatePostResponse
    };
  };
}
```

**Error Responses:**
- `403`: Insufficient permissions
- `404`: Post not found
- `422`: Validation errors

---

## Next.js API Client Example

```typescript
// lib/api.ts
const API_BASE_URL = 'http://localhost:8000/api/v1';

interface ApiClientConfig {
  token: string;
}

class ApiClient {
  private token: string;
  private baseUrl: string;

  constructor({ token }: ApiClientConfig) {
    this.token = token;
    this.baseUrl = API_BASE_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new ApiError(data.message, response.status, data.errors);
    }

    return data;
  }

  // Page methods
  async getPage(pageId: number) {
    return this.request<GetPageResponse>(`/admin/pages/${pageId}`, {
      method: 'GET',
    });
  }

  async createPage(payload: CreatePageRequest) {
    return this.request<CreatePageResponse>('/admin/pages', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updatePage(pageId: number, payload: UpdatePageRequest) {
    return this.request<UpdatePageResponse>(`/admin/pages/${pageId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }

  // Post methods
  async getPost(postId: number) {
    return this.request<GetPostResponse>(`/admin/posts/${postId}`, {
      method: 'GET',
    });
  }

  async createPost(payload: CreatePostRequest) {
    return this.request<CreatePostResponse>('/admin/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updatePost(postId: number, payload: UpdatePostRequest) {
    return this.request<UpdatePostResponse>(`/admin/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  }
}

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export { ApiClient, ApiError };
```

---

## Next.js Builder Page Example

```tsx
// app/builder/page.tsx
'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiClient } from '@/lib/api';

interface PageFormData {
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  content: string;
  template: string;
  seo_title: string;
  seo_description: string;
  // ... other fields
}

export default function BuilderPage() {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get('page');
  const postParam = searchParams.get('post');
  const token = searchParams.get('token');

  const [isEditing, setIsEditing] = useState(false);
  const [resourceId, setResourceId] = useState<number | null>(null);
  const [resourceType, setResourceType] = useState<'page' | 'post' | null>(null);
  const [formData, setFormData] = useState<PageFormData>({
    title: '',
    slug: '',
    status: 'draft',
    content: '',
    template: 'default',
    seo_title: '',
    seo_description: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      // Handle missing token
      return;
    }

    if (pageParam === 'new') {
      setIsEditing(false);
      setResourceType('page');
    } else if (pageParam && !isNaN(Number(pageParam))) {
      setIsEditing(true);
      setResourceId(Number(pageParam));
      setResourceType('page');
      loadPage(Number(pageParam), token);
    } else if (postParam && !isNaN(Number(postParam))) {
      setIsEditing(true);
      setResourceId(Number(postParam));
      setResourceType('post');
      loadPost(Number(postParam), token);
    }
  }, [pageParam, postParam, token]);

  const loadPage = async (pageId: number, token: string) => {
    const api = new ApiClient({ token });
    try {
      const response = await api.getPage(pageId);
      const page = response.data.page;
      setFormData({
        title: page.title,
        slug: page.slug,
        status: page.status,
        content: page.content || '',
        template: page.template,
        seo_title: page.seo.title || '',
        seo_description: page.seo.description || '',
        // ... map other fields
      });
    } catch (error) {
      // Handle error (show toast, redirect, etc.)
    }
  };

  const loadPost = async (postId: number, token: string) => {
    const api = new ApiClient({ token });
    try {
      const response = await api.getPost(postId);
      const post = response.data.post;
      setFormData({
        title: post.title,
        slug: post.slug,
        status: post.status,
        content: post.content || '',
        template: 'default',
        seo_title: post.seo.title || '',
        seo_description: post.seo.description || '',
        // ... map other fields
      });
    } catch (error) {
      // Handle error (show toast, redirect, etc.)
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const api = new ApiClient({ token: token! });

    try {
      if (resourceType === 'page') {
        if (isEditing && resourceId) {
          await api.updatePage(resourceId, formData);
        } else {
          await api.createPage(formData);
        }
      } else if (resourceType === 'post') {
        if (isEditing && resourceId) {
          await api.updatePost(resourceId, formData as any);
        } else {
          await api.createPost(formData as any);
        }
      }
      // Handle success (redirect, show toast, etc.)
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(error.errors || {});
      }
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <input
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        placeholder="Title"
      />
      {errors.title && (
        <div className="error">{errors.title.join(', ')}</div>
      )}

      <input
        value={formData.slug}
        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
        placeholder="Slug"
      />
      {errors.slug && (
        <div className="error">{errors.slug.join(', ')}</div>
      )}

      <select
        value={formData.status}
        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
      >
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </select>
      {errors.status && (
        <div className="error">{errors.status.join(', ')}</div>
      )}

      {/* Add more fields... */}

      <button type="submit" disabled={saving}>
        {saving ? 'Saving...' : isEditing ? 'Update' : 'Create'}
      </button>
    </form>
  );
}
```

---

## Validation Rules Summary

### Pages

| Field | Rules |
|-------|-------|
| title | required, max 180 chars |
| slug | required, max 220 chars, unique |
| status | required, one of: draft, published, archived |
| template | optional, max 80 chars |
| content | optional |
| seo_title | optional, max 160 chars |
| seo_description | optional, max 255 chars |
| canonical_url | optional, valid URL |
| og_image_url | optional, valid URL |

### Posts

| Field | Rules |
|-------|-------|
| title | required, max 180 chars |
| slug | required, max 220 chars, unique |
| status | required, one of: draft, published, archived |
| excerpt | optional |
| content | optional |
| category_id | optional, must exist |
| tag_ids | optional, array of valid tag IDs |
| featured_image_url | optional, valid URL |
| reading_time_minutes | optional, 1-300 |

---

## Permissions

| Action | Required Permission |
|--------|---------------------|
| Create Page | `super-admin` \| `admin` \| `pages.manage` |
| Update Page | `super-admin` \| `admin` \| `pages.manage` |
| Create Post | `super-admin` \| `admin` \| `posts.manage` |
| Update Post | `super-admin` \| `admin` \| `posts.manage` |
