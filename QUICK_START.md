# 🚀 Quick Start: Laravel + Puck Integration

## ⚡ 3-Step Setup

### 1️⃣ Laravel Setup (5 minutes)

Add to your Laravel admin blade file (e.g., `resources/views/admin/pages/index.blade.php`):

```blade
<!-- Add this button where you want to create pages -->
<a 
    href="http://localhost:3000/builder?page=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-primary"
>
    🎨 Create with Puck Builder
</a>

<!-- Add this edit button in your pages table -->
@foreach($pages as $page)
    <a 
        href="http://localhost:3000/builder?page={{ $page->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
        target="_blank"
        class="btn btn-sm btn-secondary"
    >
        ✏️ Edit
    </a>
@endforeach
```

### 2️⃣ Laravel API Routes

Add to `routes/api.php`:

```php
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/admin/pages/{id}', [PageController::class, 'show']);
    Route::post('/admin/pages', [PageController::class, 'store']);
    Route::put('/admin/pages/{id}', [PageController::class, 'update']);
});
```

### 3️⃣ Done! ✅

That's it! Now you can:
- Click "Create with Puck Builder" → Opens builder
- Build your page visually
- Click "Create Page" → Saves to Laravel database
- Click "Edit" → Opens builder with existing content

---

## 🔗 URL Formats

| Action | URL |
|--------|-----|
| **Create** | `http://localhost:3000/builder?page=new&token={token}` |
| **Edit** | `http://localhost:3000/builder?page={page_id}&token={token}` |

---

## 📋 Laravel Controller (Copy-Paste)

```php
<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PageController extends Controller
{
    public function show($id)
    {
        $page = Page::findOrFail($id);
        return response()->json([
            'message' => 'Page loaded.',
            'data' => ['page' => $page]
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
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['title']);
        $validated['author_id'] = auth()->id();
        $validated['content'] = json_decode($validated['content'], true);

        $page = Page::create($validated);

        return response()->json([
            'message' => 'Page created.',
            'data' => ['page' => $page]
        ], 201);
    }

    public function update($id, Request $request)
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'sometimes|nullable|string|max:200',
            'status' => 'sometimes|required|in:draft,published',
            'content' => 'sometimes|required|json',
            'template' => 'nullable|string|max:100',
        ]);

        if (isset($validated['content'])) {
            $validated['content'] = json_decode($validated['content'], true);
        }

        $page->update($validated);

        return response()->json([
            'message' => 'Page updated.',
            'data' => ['page' => $page]
        ]);
    }
}
```

---

## 🗄️ Database Migration (Copy-Paste)

```php
Schema::create('pages', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->string('slug')->unique();
    $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
    $table->json('content'); // Puck stores JSON here
    $table->string('template')->default('puck');
    $table->text('excerpt')->nullable();
    $table->foreignId('author_id')->constrained('users');
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});
```

---

## 🔐 CORS Setup (Laravel)

In `config/cors.php`:

```php
'allowed_origins' => ['http://localhost:3000'],
'supports_credentials' => true,
```

---

## 🎯 How It Works

```
┌─────────────────┐
│  Laravel Admin  │
│                 │
│  [Create Page]──┼─────► Opens: http://localhost:3000/builder?page=new&token=xxx
│                 │
└─────────────────┘
         │
         │ User builds page visually
         ▼
┌─────────────────┐
│   Puck Builder  │
│                 │
│  [Save Page]────┼─────► POST to: /api/v1/admin/pages
│                 │       Saves JSON to Laravel DB
└─────────────────┘
```

---

## ✅ Testing

1. **Start Laravel:**
   ```bash
   php artisan serve
   ```

2. **Start Next.js:**
   ```bash
   npm run dev
   ```

3. **Visit Laravel Admin:**
   - Go to your pages section
   - Click "Create with Puck Builder"
   - Builder opens in new tab

4. **Build Page:**
   - Enter title
   - Drag components
   - Click "Create Page"

5. **Verify:**
   - Check Laravel database
   - Page should be saved with JSON content

---

## 🐛 Common Issues

### "401 Unauthorized"
**Problem:** Token not valid  
**Solution:** Regenerate token: `auth()->user()->createToken('builder')->plainTextToken`

### "CORS Error"
**Problem:** CORS not configured  
**Solution:** Update `config/cors.php` to allow `http://localhost:3000`

### "Content not saving"
**Problem:** Content field not JSON  
**Solution:** Make sure database column is `json` type

---

## 📞 Need More Help?

- Full documentation: `LARAVEL_INTEGRATION.md`
- Puck components: `PUCK_IMPLEMENTATION.md`
- API docs: `docs/API.md`
