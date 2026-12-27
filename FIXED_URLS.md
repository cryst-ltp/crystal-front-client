# ✅ Fixed URLs - Laravel + Puck Integration

## 🎯 Correct URLs to Use

### Page Builder
```
http://localhost:3000/builder?page=new&token={your_token}
http://localhost:3000/builder?page={page_id}&token={your_token}
```

### Post Builder
```
http://localhost:3000/post-builder?post=new&token={your_token}
http://localhost:3000/post-builder?post={post_id}&token={your_token}
```

---

## 🔧 What Was Fixed

1. ✅ **Removed Header/Footer** - Builder pages now use a minimal layout
2. ✅ **Clean Design** - No website navigation in builder
3. ✅ **Proper Routing** - Builder pages in separate route group `(builder)`
4. ✅ **Token Auth** - Laravel Sanctum token passed via URL

---

## 📝 Laravel Blade Example

```blade
<!-- Create Page Button -->
<a 
    href="http://localhost:3000/builder?page=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-primary"
>
    🎨 Create Page
</a>

<!-- Edit Page Button -->
@foreach($pages as $page)
    <a 
        href="http://localhost:3000/builder?page={{ $page->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
        target="_blank"
        class="btn btn-sm btn-secondary"
    >
        ✏️ Edit
    </a>
@endforeach

<!-- Create Post Button -->
<a 
    href="http://localhost:3000/post-builder?post=new&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
    target="_blank"
    class="btn btn-success"
>
    ✍️ Create Post
</a>

<!-- Edit Post Button -->
@foreach($posts as $post)
    <a 
        href="http://localhost:3000/post-builder?post={{ $post->id }}&token={{ auth()->user()->createToken('builder')->plainTextToken }}" 
        target="_blank"
        class="btn btn-sm btn-info"
    >
        ✏️ Edit Post
    </a>
@endforeach
```

---

## 🧪 Test It Now

1. **Start Next.js:**
   ```bash
   npm run dev
   ```

2. **Get Token from Laravel:**
   ```php
   // In Laravel tinker or route
   auth()->user()->createToken('builder')->plainTextToken
   ```

3. **Visit URL:**
   ```
   http://localhost:3000/builder?page=new&token=1|xxxxx
   ```

4. **You Should See:**
   - ✅ Clean builder interface
   - ✅ No website header/footer
   - ✅ Puck editor sidebar with components
   - ✅ Top bar with title/slug inputs
   - ✅ "Create Page" button

---

## 🎨 Builder Layout

The builder now uses a minimal layout without:
- ❌ Website Header
- ❌ Website Footer
- ❌ Navigation Menu

Only includes:
- ✅ Builder Top Bar (title, slug, save button)
- ✅ Puck Editor (components sidebar + canvas)

---

## 📁 File Structure

```
app/
├── (builder)/              # ← Builder route group (no header/footer)
│   ├── layout.tsx          # ← Minimal layout
│   ├── builder/
│   │   └── page.tsx        # ← Page builder
│   └── post-builder/
│       └── page.tsx        # ← Post builder
├── layout.tsx              # ← Main layout (with header/footer)
└── page.tsx                # ← Home page
```

---

## 🐛 Still Having Issues?

### "401 Unauthorized"
- Token is invalid or expired
- Generate new token: `auth()->user()->createToken('builder')->plainTextToken`

### "Failed to load page"
- Check Laravel API is running: `http://localhost:8000`
- Verify API routes exist in `routes/api.php`
- Check CORS config allows Next.js origin

### Builder looks broken
- Clear browser cache
- Check browser console for errors
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`

---

## ✅ Quick Checklist

- [ ] Next.js dev server running
- [ ] Laravel API running
- [ ] CORS configured in Laravel
- [ ] Token generated from Laravel
- [ ] URL format correct (`/builder` not `/builder/page`)
- [ ] Token passed in URL parameter

---

## 📞 Documentation

- Page Builder Guide: `QUICK_START.md`
- Post Builder Guide: `POST_BUILDER_GUIDE.md`
- Full Laravel Integration: `LARAVEL_INTEGRATION.md`
