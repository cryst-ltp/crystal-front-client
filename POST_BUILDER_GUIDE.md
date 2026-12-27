# 📝 Blog Post Builder - Laravel Integration

## Quick Start

### 1️⃣ URL for Laravel Admin

```blade
<!-- Create Post -->
<a 
    href="http://localhost:3000/post-builder?post=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-primary"
>
    ✍️ Create Post
</a>

<!-- Edit Post -->
<a 
    href="http://localhost:3000/post-builder?post={{ $post->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-sm btn-secondary"
>
    ✏️ Edit Post
</a>
```

### 2️⃣ Laravel API Routes

```php
// routes/api.php
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/admin/posts/{id}', [PostController::class, 'show']);
    Route::post('/admin/posts', [PostController::class, 'store']);
    Route::put('/admin/posts/{id}', [PostController::class, 'update']);
});
```

### 3️⃣ Laravel Controller

```php
<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function show($id)
    {
        $post = Post::with(['author', 'category', 'tags'])->findOrFail($id);
        
        return response()->json([
            'message' => 'Post loaded.',
            'data' => ['post' => $post]
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:200',
            'slug' => 'nullable|string|max:200',
            'status' => 'required|in:draft,published',
            'excerpt' => 'nullable|string|max:500',
            'content' => 'required|json',
            'category_id' => 'nullable|exists:categories,id',
            'tag_ids' => 'nullable|array',
            'reading_time_minutes' => 'nullable|integer',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['title']);
        $validated['author_id'] = auth()->id();
        $validated['content'] = json_decode($validated['content'], true);

        $post = Post::create($validated);

        // Attach tags if provided
        if (isset($validated['tag_ids'])) {
            $post->tags()->sync($validated['tag_ids']);
        }

        return response()->json([
            'message' => 'Post created.',
            'data' => ['post' => $post->fresh()]
        ], 201);
    }

    public function update($id, Request $request)
    {
        $post = Post::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:200',
            'slug' => 'sometimes|nullable|string|max:200',
            'status' => 'sometimes|required|in:draft,published',
            'excerpt' => 'nullable|string|max:500',
            'content' => 'sometimes|required|json',
            'category_id' => 'nullable|exists:categories,id',
            'tag_ids' => 'nullable|array',
            'reading_time_minutes' => 'nullable|integer',
        ]);

        if (isset($validated['content'])) {
            $validated['content'] = json_decode($validated['content'], true);
        }

        $post->update($validated);

        // Sync tags
        if (isset($validated['tag_ids'])) {
            $post->tags()->sync($validated['tag_ids']);
        }

        return response()->json([
            'message' => 'Post updated.',
            'data' => ['post' => $post->fresh()]
        ]);
    }
}
```

---

## 🎨 Post Builder Components

### **Post-Specific Components**

| Component | Description |
|-----------|-------------|
| `PostHeader` | Title, meta, featured image, author |
| `AuthorBio` | Author biography box |
| `TableOfContents` | Navigation for long posts |
| `RelatedPosts` | Display related articles |
| `ShareButtons` | Social sharing buttons |
| `Callout` | Info/warning/success boxes |
| `Quote` | Styled quote blocks |
| `CodeBlock` | Code snippets |

### **General Content Components**

| Component | Description |
|-----------|-------------|
| `ContentBlock` | Rich text content |
| `ImageBlock` | Image display |
| `VideoSection` | Video embed |
| `CTABlock` | Call-to-action |
| `DividerBlock` | Section divider |
| `SpacingBlock` | Vertical spacing |

---

## 🗄️ Database Schema

```php
Schema::create('posts', function (Blueprint $table) {
    $table->id();
    $table->string('title');
    $table->string('slug')->unique();
    $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
    $table->text('excerpt')->nullable();
    $table->json('content'); // Puck JSON data
    $table->integer('reading_time_minutes')->nullable();
    $table->foreignId('author_id')->constrained('users');
    $table->foreignId('category_id')->nullable()->constrained('categories');
    $table->timestamp('published_at')->nullable();
    $table->timestamps();
});

// Tags pivot
Schema::create('post_tag', function (Blueprint $table) {
    $table->id();
    $table->foreignId('post_id')->constrained()->onDelete('cascade');
    $table->foreignId('tag_id')->constrained()->onDelete('cascade');
});
```

---

## 📋 Usage Flow

### Creating a Post

1. **Laravel Admin** → Posts → "Create Post"
2. Opens: `http://localhost:3000/post-builder?post=new&token=xxx`
3. **Post Builder**:
   - Enter title, excerpt
   - Drag post components
   - Configure each block
   - Set status
   - Click "Create Post"
4. Saves to Laravel `posts` table as JSON
5. Returns to Laravel admin

### Editing a Post

1. **Laravel Admin** → Posts → Edit button
2. Opens: `http://localhost:3000/post-builder?post={id}&token=xxx`
3. **Post Builder** loads existing content
4. Modify components
5. Click "Save Changes"

---

## 🔐 URLs Reference

| Action | URL |
|--------|-----|
| Create Post | `http://localhost:3000/post-builder?post=new&token={token}` |
| Edit Post | `http://localhost:3000/post-builder?post={id}&token={token}` |
| Posts List | `http://localhost:3000/admin/posts` |

---

## ✅ Checklist

- [ ] Add API routes to Laravel
- [ ] Create PostController
- [ ] Update Post model
- [ ] Run database migration
- [ ] Configure CORS
- [ ] Add Create/Edit buttons to Laravel admin
- [ ] Test post creation
- [ ] Test post editing

---

## 🎯 Example Post Content

```json
{
  "content": [
    {
      "type": "PostHeader",
      "props": {
        "showTitle": true,
        "showFeaturedImage": true,
        "showMeta": true,
        "alignment": "center"
      }
    },
    {
      "type": "TableOfContents",
      "props": {
        "title": "Contents",
        "items": [
          {"id": "intro", "title": "Introduction", "level": 1}
        ]
      }
    },
    {
      "type": "ContentBlock",
      "props": {
        "content": "<p>Your content here...</p>"
      }
    },
    {
      "type": "Callout",
      "props": {
        "type": "tip",
        "title": "Pro Tip",
        "content": "Helpful information..."
      }
    },
    {
      "type": "AuthorBio",
      "props": {
        "authorName": "John Doe",
        "authorRole": "Content Writer",
        "authorBio": "Bio text..."
      }
    },
    {
      "type": "ShareButtons",
      "props": {
        "title": "Share this post",
        "showFacebook": true,
        "showTwitter": true
      }
    },
    {
      "type": "RelatedPosts",
      "props": {
        "title": "Related Posts",
        "columns": 3,
        "posts": [...]
      }
    }
  ],
  "root": {}
}
```

---

## 🐛 Troubleshooting

### "401 Unauthorized"
**Solution:** Regenerate token: `auth()->user()->createToken('builder')->plainTextToken`

### "CORS Error"
**Solution:** Update `config/cors.php` to allow `http://localhost:3000`

### "Content not saving"
**Solution:** Ensure `content` column is `json` type in database

---

## 📞 Support

- Page Builder: `QUICK_START.md`
- Full Laravel Integration: `LARAVEL_INTEGRATION.md`
- Puck Components: `PUCK_IMPLEMENTATION.md`
