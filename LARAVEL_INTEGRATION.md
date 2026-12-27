# 🔗 Laravel Integration Guide

## Overview

This guide shows you how to integrate the Puck page builder with your Laravel admin panel.

---

## 🔧 Laravel Backend Setup

### 1. API Endpoints Needed

Add these endpoints to your Laravel `routes/api.php`:

```php
// routes/api.php

use App\Http\Controllers\Admin\PageController;

Route::middleware(['auth:sanctum'])->group(function () {
    // Pages
    Route::get('/api/v1/admin/pages', [PageController::class, 'index']);
    Route::get('/api/v1/admin/pages/{id}', [PageController::class, 'show']);
    Route::post('/api/v1/admin/pages', [PageController::class, 'store']);
    Route::put('/api/v1/admin/pages/{id}', [PageController::class, 'update']);
    Route::patch('/api/v1/admin/pages/{id}', [PageController::class, 'patch']);
    Route::delete('/api/v1/admin/pages/{id}', [PageController::class, 'destroy']);
});
```

### 2. Page Controller

Create `app/Http/Controllers/Admin/PageController.php`:

```php
<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PageController extends Controller
{
    public function index()
    {
        $pages = Page::with('author')->latest()->get();
        
        return response()->json([
            'message' => 'Pages loaded.',
            'data' => [
                'pages' => $pages
            ]
        ]);
    }

    public function show($id)
    {
        $page = Page::with('author')->findOrFail($id);
        
        return response()->json([
            'message' => 'Page loaded.',
            'data' => [
                'page' => $page
            ]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'slug' => 'nullable|string|max:200',
            'status' => 'required|in:draft,published',
            'content' => 'required|json',
            'template' => 'nullable|string|max:100',
            'excerpt' => 'nullable|string|max:500',
            'seo_title' => 'nullable|string|max:60',
            'seo_description' => 'nullable|string|max:160',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['title']);
        $validated['author_id'] = auth()->id();

        $page = Page::create($validated);

        return response()->json([
            'message' => 'Page created successfully.',
            'data' => [
                'page' => $page->fresh()
            ]
        ], 201);
    }

    public function update($id, Request $request)
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'nullable|string|max:200',
            'status' => 'sometimes|required|in:draft,published',
            'content' => 'sometimes|required|json',
            'template' => 'nullable|string|max:100',
            'excerpt' => 'nullable|string|max:500',
            'seo_title' => 'nullable|string|max:60',
            'seo_description' => 'nullable|string|max:160',
        ]);

        $page->update($validated);

        return response()->json([
            'message' => 'Page updated successfully.',
            'data' => [
                'page' => $page->fresh()
            ]
        ]);
    }

    public function patch($id, Request $request)
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'sometimes|nullable|string|max:200',
            'status' => 'sometimes|required|in:draft,published',
            'content' => 'sometimes|required|json',
        ]);

        $page->update($validated);

        return response()->json([
            'message' => 'Page updated successfully.',
            'data' => [
                'page' => $page->fresh()
            ]
        ]);
    }

    public function destroy($id)
    {
        $page = Page::findOrFail($id);
        $page->delete();

        return response()->json([
            'message' => 'Page deleted successfully.',
            'data' => null
        ]);
    }
}
```

### 3. Page Model

Make sure your `app/Models/Page.php` has:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'status',
        'content',
        'template',
        'excerpt',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'canonical_url',
        'og_title',
        'og_description',
        'og_image_url',
        'is_noindex',
        'is_nofollow',
        'schema_markup',
        'extras',
        'author_id',
        'published_at',
    ];

    protected $casts = [
        'content' => 'array',
        'seo_title' => 'string',
        'seo_description' => 'string',
        'seo_keywords' => 'string',
        'schema_markup' => 'array',
        'extras' => 'array',
        'is_noindex' => 'boolean',
        'is_nofollow' => 'boolean',
        'published_at' => 'datetime',
    ];

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}
```

### 4. Database Migration

Make sure your pages table has:

```php
Schema::create('pages', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->string('slug')->unique();
    $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
    $table->json('content'); // Puck JSON data
    $table->string('template')->default('puck');
    $table->text('excerpt')->nullable();
    
    // SEO
    $table->string('seo_title')->nullable();
    $table->text('seo_description')->nullable();
    $table->text('seo_keywords')->nullable();
    $table->string('canonical_url')->nullable();
    
    // Social
    $table->string('og_title')->nullable();
    $table->text('og_description')->nullable();
    $table->string('og_image_url')->nullable();
    
    // Advanced
    $table->boolean('is_noindex')->default(false);
    $table->boolean('is_nofollow')->default(false);
    $table->json('schema_markup')->nullable();
    $table->json('extras')->nullable();
    
    // Meta
    $table->foreignId('author_id')->constrained('users');
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});
```

### 5. CORS Configuration

In `config/cors.php`, allow your Next.js app:

```php
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => ['http://localhost:3000', 'https://your-nextjs-app.com'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,
];
```

---

## 🎨 Laravel Admin Integration

### Option 1: Simple Link (Recommended)

In your Laravel admin blade view:

```blade
<!-- Create Page Button -->
<a 
    href="{{ config('app.nextjs_url') }}/builder?page=new&token={{ auth()->user()->createToken('page-builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-primary"
>
    <i class="fas fa-plus"></i> Create Page
</a>

<!-- Edit Page Button (in pages list) -->
@foreach($pages as $page)
    <a 
        href="{{ config('app.nextjs_url') }}/builder?page={{ $page->id }}&token={{ auth()->user()->createToken('page-builder')->plainTextToken }}" 
        target="_blank"
        class="btn btn-sm btn-secondary"
    >
        <i class="fas fa-edit"></i> Edit
    </a>
@endforeach
```

### Option 2: Modal/iframe Integration

Embed the builder in a modal:

```blade
<!-- Create Page Modal -->
<div id="builderModal" class="modal fixed inset-0 bg-black bg-opacity-50 z-50 hidden">
    <div class="modal-content w-full h-full">
        <iframe 
            id="builderFrame"
            src="" 
            class="w-full h-full"
            frameborder="0"
        ></iframe>
    </div>
    <button onclick="closeBuilder()" class="absolute top-4 right-4 text-white text-4xl">&times;</button>
</div>

<script>
function openBuilder(pageId = 'new') {
    const token = '{{ auth()->user()->createToken('page-builder')->plainTextToken }}';
    const url = '{{ config('app.nextjs_url') }}/builder?page=' + pageId + '&token=' + token;
    
    document.getElementById('builderFrame').src = url;
    document.getElementById('builderModal').classList.remove('hidden');
}

function closeBuilder() {
    document.getElementById('builderModal').classList.add('hidden');
    document.getElementById('builderFrame').src = '';
    
    // Reload page list
    location.reload();
}

// Listen for save events
window.addEventListener('message', function(event) {
    if (event.data && event.data.type === 'page_saved') {
        console.log('Page saved:', event.data);
        closeBuilder();
    }
});
</script>
```

---

## 📋 Environment Variables

### Laravel (.env)
```env
NEXTJS_URL=http://localhost:3000
# or for production
# NEXTJS_URL=https://your-nextjs-app.com
```

### Next.js (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 🚀 Usage Flow

### Creating a New Page

1. **In Laravel Admin:**
   - Go to Pages section
   - Click "Create Page"
   - Opens Puck builder in new tab

2. **In Puck Builder:**
   - Enter page title
   - Drag components from sidebar
   - Configure each component
   - Set status (Draft/Published)
   - Click "Create Page"

3. **After Save:**
   - Builder URL updates with new page ID
   - Success message appears
   - Modal closes (if using modal)
   - Page list refreshes

### Editing Existing Page

1. **In Laravel Admin:**
   - Go to Pages list
   - Click "Edit" on any page
   - Opens Puck builder with existing content

2. **In Puck Builder:**
   - Modify components
   - Change content
   - Click "Save Changes"

3. **After Save:**
   - Success message appears
   - Changes saved to Laravel database

---

## 🔐 Authentication

### Token-Based Auth

The builder uses Laravel Sanctum tokens:

```php
// Generate token for current user
$token = auth()->user()->createToken('page-builder')->plainTextToken;

// Use in URL
$builderUrl = config('app.nextjs_url') . "/builder?page=new&token={$token}";
```

### Token Expiry (Optional)

Set token expiry in `AuthServiceProvider`:

```php
public function boot()
{
    Sanctum::tokensCan([
        'page-builder' => 'Build and edit pages',
    ]);
}
```

---

## 📡 API Response Format

### Create Page Response
```json
{
  "message": "Page created successfully.",
  "data": {
    "page": {
      "id": 1,
      "title": "About Us",
      "slug": "about-us",
      "status": "draft",
      "content": {"content":[], "root":{}},
      "template": "puck",
      "author_id": 1,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### Get Page Response
```json
{
  "message": "Page loaded.",
  "data": {
    "page": {
      "id": 1,
      "title": "About Us",
      "slug": "about-us",
      "status": "published",
      "content": {
        "content": [
          {
            "type": "AboutIntro",
            "props": {...}
          }
        ],
        "root": {}
      },
      "template": "puck"
    }
  }
}
```

---

## ✅ Checklist

- [ ] Add API routes to Laravel
- [ ] Create PageController
- [ ] Update Page model
- [ ] Run database migration
- [ ] Configure CORS
- [ ] Add NEXTJS_URL to Laravel .env
- [ ] Add API URL to Next.js .env
- [ ] Add Create/Edit buttons to Laravel admin
- [ ] Test page creation
- [ ] Test page editing
- [ ] Test save functionality

---

## 🎯 Quick Start URLs

| Action | URL |
|--------|-----|
| Create Page | `http://localhost:3000/builder?page=new&token={token}` |
| Edit Page | `http://localhost:3000/builder?page={id}&token={token}` |
| View Pages List | `http://localhost:3000/admin/pages` |

---

## 🐛 Troubleshooting

### CORS Error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution:** Update `config/cors.php` to allow Next.js origin

### 401 Unauthorized
```
Failed to load page: 401 Unauthorized
```
**Solution:** Ensure token is valid and passed in URL

### Content Not Saving
```
Page saves but content is empty
```
**Solution:** Check that `content` field is JSON type in database

---

## 📞 Support

For issues, check:
1. Laravel logs: `storage/logs/laravel.log`
2. Next.js console: Browser DevTools
3. Network tab: Check API requests
