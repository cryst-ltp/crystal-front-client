# Builder Link Integration Summary

Quick reference for integrating Laravel with the Next.js Puck builder.

---

## Quick Start

### 1. Environment Configuration

Add to `.env`:
```env
FRONTEND_URL=http://localhost:3000
```

### 2. Use in Blade Views

#### Page Builder Links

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

#### Post Builder Links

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

#### Using Blade Component

```blade
<!-- Create Page -->
<x-builder-link type="page" mode="create" />

<!-- Edit Page -->
<x-builder-link type="page" mode="edit" :model="$page" size="sm" variant="secondary" />

<!-- Create Post -->
<x-builder-link type="post" mode="create" />

<!-- Edit Post -->
<x-builder-link type="post" mode="edit" :model="$post" size="sm" variant="secondary" />
```

#### Using Helper Trait

```php
use App\Support\HasBuilderLinks;

class MyController extends Controller
{
    use HasBuilderLinks;

    public function index()
    {
        return view('admin.index', [
            'createPageLink' => $this->createPageBuilderLink(),
            'editPageLink' => $this->editPageBuilderLink($page->id),
            'createPostLink' => $this->createPostBuilderLink(),
            'editPostLink' => $this->editPostBuilderLink($post->id),
        ]);
    }
}
```

---

## URL Patterns

| Builder | Action | Query Parameters | Example |
|---------|--------|-----------------|---------|
| Page | Create | `?page=new&token={token}` | `/builder?page=new&token=1\|abc...` |
| Page | Edit | `?page={id}&token={token}` | `/builder?page=5&token=1\|abc...` |
| Post | Create | `?post=new&token={token}` | `/post-builder?post=new&token=1\|abc...` |
| Post | Edit | `?post={id}&token={token}` | `/post-builder?post=10&token=1\|abc...` |

---

## Next.js Routes

Your Next.js app should have two builder routes:

### Page Builder: `/builder`
- Handles page creation and editing
- Reads `page` query parameter

### Post Builder: `/post-builder`
- Handles post creation and editing
- Reads `post` query parameter

## Files Created/Updated

| File | Purpose |
|------|---------|
| `app/Support/HasBuilderLinks.php` | Helper trait for generating builder URLs |
| `docs/BUILDER_INTEGRATION.md` | Complete API and integration guide |
| `docs/openapi/v1.yaml` | OpenAPI specification |
| `.env.example` | Added `FRONTEND_URL` variable |

---

## Token Authentication

The builder uses Laravel Sanctum tokens:

```php
// Generate token
$token = auth()->user()->createToken('builder')->plainTextToken;

// Token format: "1|abc123xyz..."
// First part is token ID, second part is the actual token
```

**Important:** Tokens created with `createToken()` are:
- Shown only once (store securely if needed)
- Valid until explicitly revoked
- Tied to the user's permissions

---

## Next.js Builder Pages

### Page Builder: `app/builder/page.tsx`

```typescript
// Next.js: app/builder/page.tsx
const searchParams = useSearchParams();
const pageParam = searchParams.get('page');
const token = searchParams.get('token');

const isEditMode = pageParam !== null && pageParam !== 'new';
const pageId = isEditMode ? parseInt(pageParam) : null;
```

### Post Builder: `app/post-builder/page.tsx`

```typescript
// Next.js: app/post-builder/page.tsx
const searchParams = useSearchParams();
const postParam = searchParams.get('post');
const token = searchParams.get('token');

const isEditMode = postParam !== null && postParam !== 'new';
const postId = isEditMode ? parseInt(postParam) : null;
```

---

## API Endpoints Reference

### Pages

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/pages/{id}` | Load page for editing |
| POST | `/api/v1/admin/pages` | Create new page |
| PUT/PATCH | `/api/v1/admin/pages/{id}` | Update existing page |

### Posts

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/posts/{id}` | Load post for editing |
| POST | `/api/v1/admin/posts` | Create new post |
| PUT/PATCH | `/api/v1/admin/posts/{id}` | Update existing post |

All endpoints require `Authorization: Bearer {token}` header.

---

## Security Considerations

1. **Token Permissions**: Tokens inherit user's roles/permissions
2. **Token Name**: Use descriptive names like `'builder'` for tracking
3. **HTTPS**: Use HTTPS in production for token transmission
4. **Token Expiry**: Consider implementing token expiration for long-lived sessions
5. **CORS**: Configure CORS in Laravel to allow Next.js domain

```php
// config/cors.php
'paths' => ['api/*'],
'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:3000')],
```

---

## Troubleshooting

### "401 Unauthorized"
- Token is missing or invalid
- Check token format in URL
- Verify Sanctum is configured correctly

### "403 Forbidden"
- User lacks required permissions
- Check role/permission middleware
- Verify user has `admin`, `super-admin`, or specific permissions

### "CORS Error"
- Add frontend URL to CORS allowed origins
- Check `config/cors.php`

### Builder page loads but shows empty
- Check if query parameters are being read correctly
- Verify API calls include Authorization header
- Check browser console for errors
