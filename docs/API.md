# CrystalValet API Documentation

Complete API reference for CrystalValet parking and valet services.

## Table of Contents

- [Base URLs](#base-urls)
- [Authentication](#authentication)
- [V1 API Endpoints](#v1-api-endpoints)
- [Legacy API Endpoints](#legacy-api-endpoints)
- [HTTP Status Codes](#http-status-codes)
- [Response Formats](#response-formats)

---

## Base URLs

| Environment | URL |
|-------------|-----|
| V1 API | `/api/v1` |
| Legacy API | `/api` |

---

## Authentication

Authenticated endpoints require **Laravel Sanctum Bearer Token**:

```
Authorization: Bearer {token}
```

### Admin Permissions

| Endpoint | Required Permission |
|----------|---------------------|
| Posts | `super-admin` \| `admin` \| `posts.manage` |
| Pages | `super-admin` \| `admin` \| `pages.manage` |

---

## V1 API Endpoints

### Auth

#### POST `/api/v1/auth/token`

Issue access token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "secret",
  "device_name": "iPhone 15"
}
```

**Response (200):**
```json
{
  "message": "Authenticated.",
  "data": {
    "token_type": "Bearer",
    "access_token": "1|abc123...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "roles": ["admin"],
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Response (401):**
```json
{
  "message": "Invalid credentials.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

---

#### DELETE `/api/v1/auth/token`

Revoke current token.

**Auth:** Required

**Response (200):**
```json
{
  "message": "Token revoked.",
  "data": null
}
```

---

#### GET `/api/v1/me`

Get current authenticated user.

**Auth:** Required

**Response (200):**
```json
{
  "message": "OK",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "roles": ["admin"],
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

### Sites

#### GET `/api/v1/sites`

List all active sites grouped by location prefix.

**Response (200):**
```json
{
  "message": "Sites loaded.",
  "data": {
    "locations": [
      {
        "id": 1,
        "name": "Heathrow",
        "url_prefix": "heathrow",
        "sites": [
          {
            "id": 1,
            "name": "Terminal 5",
            "slug": "terminal-5",
            "navigation_title": "T5",
            "closed_dates": ["2024-12-25", "2024-12-26"]
          }
        ]
      }
    ],
    "gift_vouchers": [
      {
        "id": 1,
        "name": "Gift Voucher £50",
        "price": 50.0,
        "duration": null,
        "image": "url",
        "video": "url",
        "product": {
          "id": 1,
          "name": "Gift Voucher",
          "description": "...",
          "category": "Gift Vouchers"
        }
      }
    ]
  }
}
```

---

#### GET `/api/v1/sites/{site}`

Get site details and products.

**Parameters:**
- `site` (path, integer): Site ID
- `date` (query, optional): Date in `Y-m-d` format

**Response (200):**
```json
{
  "message": "Site products loaded.",
  "data": {
    "site": {
      "id": 1,
      "name": "Terminal 5",
      "slug": "terminal-5",
      "address": "Heathrow Airport",
      "contact_phone": "+44 20 1234 5678",
      "contact_email": "info@example.com",
      "navigation_title": "T5",
      "schedule": {
        "monday": {"from": "06:00", "to": "22:00"},
        "tuesday": {"from": "06:00", "to": "22:00"},
        "wednesday": {"from": "06:00", "to": "22:00"},
        "thursday": {"from": "06:00", "to": "22:00"},
        "friday": {"from": "06:00", "to": "22:00"},
        "saturday": {"from": "08:00", "to": "20:00"},
        "sunday": {"from": "08:00", "to": "20:00"}
      },
      "closed_dates": ["2024-12-25"],
      "time_slots": ["06:00", "06:30", "07:00"]
    },
    "site_products": [
      {
        "id": 1,
        "name": "Mini Valet",
        "price": 45.0,
        "duration": 45.0,
        "image": "url",
        "video": "url",
        "product": {
          "id": 1,
          "name": "Mini Valet",
          "description": "...",
          "category": "Washing services"
        }
      }
    ]
  }
}
```

**Response (404):** Site not found or inactive

---

#### GET `/api/v1/sites/{site}/time-slots`

Get available time slots for a specific date.

**Parameters:**
- `site` (path, integer): Site ID
- `date` (query, required): Date in `Y-m-d` format

**Response (200):**
```json
{
  "message": "Time slots loaded.",
  "data": {
    "site_id": 1,
    "date": "2024-06-15",
    "time_slots": ["06:00", "06:30", "07:00", "07:30"]
  }
}
```

**Response (422):** Validation error (missing/invalid date)

---

### Checkout

#### POST `/api/v1/checkout/valet`

Get valet checkout preview.

**Request:**
```json
{
  "entry_date": "2024-06-15",
  "entry_time": "10:00",
  "site_product": 1
}
```

**Response (200):**
```json
{
  "message": "Valet checkout data ready.",
  "data": {
    "product": {
      "site_product_id": 1,
      "name": "Heathrow T5 : Mini Valet : 10:00 Saturday 15th June 2024",
      "price": 45.0
    }
  }
}
```

**Response (422):** Validation errors

---

#### POST `/api/v1/checkout/calculate`

Calculate order totals with discount.

**Request:**
```json
{
  "site_product": 1,
  "entry_date": "2024-06-15",
  "entry_time": "10:00",
  "coupon_code": "SAVE10"
}
```

**Response (200):**
```json
{
  "message": "Calculation generated.",
  "data": {
    "calculation": {
      "site_product_id": 1,
      "subtotal": 45.0,
      "discount": 4.5,
      "total": 40.5,
      "applied_discount": "SAVE10"
    }
  }
}
```

---

#### POST `/api/v1/checkout/voucher`

Get voucher checkout preview.

**Request:**
```json
{
  "site_product": 1,
  "voucher_message": "Happy Birthday!"
}
```

**Response (200):**
```json
{
  "message": "Voucher checkout data ready.",
  "data": {
    "product": {
      "site_product_id": 1,
      "name": "Heathrow T5 : Mini Valet",
      "price": 45.0,
      "voucher_message": "Happy Birthday!"
    }
  }
}
```

---

### Orders

#### POST `/api/v1/orders/valet`

Create a valet order.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+44 7700 900000",
  "entry_date": "2024-06-15",
  "entry_time": "10:00",
  "site_product": 1,
  "payment_method": "paypal",
  "order_comments": "Please handle with care",
  "coupon_code": "SAVE10"
}
```

**Response (200):**
```json
{
  "message": "Valet order created.",
  "data": {
    "order": {
      "id": 123,
      "total": 40.5,
      "discount": 4.5,
      "payment_method": "paypal",
      "status": "unpaid"
    },
    "payment": {
      "session_id": "sess_abc123",
      "redirect_url": "https://paypal.com/checkout/..."
    }
  }
}
```

---

#### POST `/api/v1/orders/voucher`

Create a voucher order.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+44 7700 900000",
  "recipient_email": "recipient@example.com",
  "recipient_name": "Jane Smith",
  "site_product": 1,
  "payment_method": "stripe",
  "voucher_message": "Happy Birthday!",
  "order_comments": "Gift order",
  "coupon_code": "GIFT10"
}
```

**Response (200):**
```json
{
  "message": "Voucher order created.",
  "data": {
    "order": {
      "id": 123,
      "total": 40.5,
      "discount": 4.5,
      "voucher": true,
      "status": "unpaid"
    },
    "payment": {
      "session_id": "sess_xyz789",
      "redirect_url": "https://stripe.com/checkout/..."
    }
  }
}
```

---

#### GET `/api/v1/orders/{order}/status`

Get order payment status.

**Parameters:**
- `order` (path, integer): Order ID

**Response (200):**
```json
{
  "message": "Order status loaded.",
  "data": {
    "order": {
      "id": 123,
      "payment_method": "paypal",
      "paid": true,
      "status": "paid",
      "total": 40.5,
      "discount": 4.5,
      "site_id": 1,
      "site_product_id": 1,
      "updated_at": "2024-06-15T10:30:00.000Z"
    }
  }
}
```

---

### Cancellations

#### POST `/api/v1/orders/{order}/cancellations`

Submit cancellation or rebooking request.

**Parameters:**
- `order` (path, integer): Order ID

**Request:**
```json
{
  "action": "cancel",
  "reason": "Flight cancelled"
}
```

**Valid Actions:** `cancel`, `rebook`

**Response (200):**
```json
{
  "message": "Cancellation request submitted for policy evaluation.",
  "data": {
    "cancellation_request": {
      "id": 1,
      "order_id": 123,
      "action": "cancel",
      "status": "pending_evaluation"
    }
  }
}
```

---

#### GET `/api/v1/orders/{order}/cancellations/{cancellation}`

Get evaluated cancellation request details.

**Parameters:**
- `order` (path, integer): Order ID
- `cancellation` (path, integer): Cancellation Request ID

**Response (200):**
```json
{
  "message": "Cancellation request loaded.",
  "data": {
    "cancellation_request": {
      "id": 1,
      "order_id": 123,
      "action": "cancel",
      "status": "approved",
      "refund_percentage": 100.0,
      "refund_amount": 40.5,
      "penalty_percentage": 0.0,
      "penalty_amount": 0.0,
      "requested_at": "2024-06-15T11:00:00.000Z"
    }
  }
}
```

**Response (404):** Cancellation does not belong to order

---

### Payments

#### POST `/api/v1/orders/{order}/payments/paypal/capture`

Capture PayPal payment for order.

**Parameters:**
- `order` (path, integer): Order ID

**Request:**
```json
{
  "paypal_order_id": "5O190127TN364715T"
}
```

**Response (200) - Payment Completed:**
```json
{
  "message": "PayPal payment captured.",
  "data": {
    "order": {
      "id": 123,
      "payment_method": "paypal",
      "paid": true,
      "status": "paid",
      "total": 40.5,
      "discount": 4.5,
      "site_id": 1,
      "site_product_id": 1,
      "updated_at": "2024-06-15T10:30:00.000Z"
    },
    "provider": "paypal",
    "paypal": {
      "capture_id": "abc123",
      "paypal_order_id": "5O190127TN364715T",
      "status": "COMPLETED"
    }
  }
}
```

**Response (422):** Capture failed or missing PayPal order ID

---

#### POST `/api/v1/orders/{order}/payments/success`

Mark order payment as successful.

**Parameters:**
- `order` (path, integer): Order ID

**Request:**
```json
{
  "provider": "stripe",
  "transaction_id": "pi_abc123",
  "reference": "ch_xyz789",
  "meta": {}
}
```

**Valid Providers:** `paypal`, `stripe`, `paymentsense`, `google`

**Response (200):**
```json
{
  "message": "Payment marked as successful.",
  "data": {
    "order": {
      "id": 123,
      "payment_method": "stripe",
      "paid": true,
      "status": "paid",
      "total": 40.5,
      "discount": 4.5,
      "site_id": 1,
      "site_product_id": 1,
      "updated_at": "2024-06-15T10:30:00.000Z"
    },
    "provider": "stripe"
  }
}
```

---

#### POST `/api/v1/orders/{order}/payments/failed`

Mark order payment as failed.

**Parameters:**
- `order` (path, integer): Order ID

**Request:**
```json
{
  "provider": "stripe",
  "transaction_id": "pi_abc123"
}
```

**Response (200):**
```json
{
  "message": "Payment marked as failed.",
  "data": {
    "order": {
      "id": 123,
      "payment_method": "stripe",
      "paid": false,
      "status": "pending",
      "total": 40.5,
      "discount": 4.5,
      "site_id": 1,
      "site_product_id": 1,
      "updated_at": "2024-06-15T10:30:00.000Z"
    },
    "provider": "stripe"
  }
}
```

---

#### POST `/api/v1/payments/webhooks/{provider}`

Receive payment provider webhook.

**Parameters:**
- `provider` (path, string): Provider name (`paypal`, `stripe`, `paymentsense`, `google`)

**Headers (PayPal):**
- `PAYPAL-AUTH-ALGO`
- `PAYPAL-CERT-URL`
- `PAYPAL-TRANSMISSION-ID`
- `PAYPAL-TRANSMISSION-SIG`
- `PAYPAL-TRANSMISSION-TIME`

**Headers (Other):**
- `X-Webhook-Secret`

**Response (200):**
```json
{
  "message": "Webhook received.",
  "data": {
    "provider": "stripe",
    "received": true
  }
}
```

**Response (403):** Invalid webhook signature

**Response (404):** Unsupported provider

---

### Admin

#### POST `/api/v1/admin/posts`

Create a new post.

**Auth:** Required  
**Permission:** `super-admin` \| `admin` \| `posts.manage`

**Request:**
```json
{
  "title": "New Blog Post",
  "slug": "new-blog-post",
  "status": "draft",
  "excerpt": "Short description",
  "content": "Full content...",
  "category_id": 1,
  "tag_ids": [1, 2, 3],
  "published_at": "2024-06-15T10:00:00Z",
  "featured_image_url": "https://example.com/image.jpg",
  "reading_time_minutes": 5,
  "seo_title": "SEO Title",
  "seo_description": "SEO Description",
  "seo_keywords": "keyword1, keyword2",
  "canonical_url": "https://example.com/post",
  "og_title": "OG Title",
  "og_description": "OG Description",
  "og_image_url": "https://example.com/og.jpg",
  "twitter_title": "Twitter Title",
  "twitter_description": "Twitter Description",
  "twitter_image_url": "https://example.com/twitter.jpg",
  "is_noindex": false,
  "is_nofollow": false,
  "schema_markup": {},
  "extras": {}
}
```

**Response (201):**
```json
{
  "message": "Post created successfully.",
  "data": {
    "post": {
      "id": 1,
      "title": "New Blog Post",
      "slug": "new-blog-post",
      "status": "draft",
      "excerpt": "Short description",
      "content": "Full content...",
      "published_at": "2024-06-15T10:00:00.000Z",
      "featured_image_url": "https://example.com/image.jpg",
      "reading_time_minutes": 5,
      "seo": {
        "title": "SEO Title",
        "description": "SEO Description",
        "keywords": "keyword1, keyword2",
        "canonical_url": "https://example.com/post",
        "is_noindex": false,
        "is_nofollow": false,
        "schema_markup": {}
      },
      "social": {
        "og_title": "OG Title",
        "og_description": "OG Description",
        "og_image_url": "https://example.com/og.jpg",
        "twitter_title": "Twitter Title",
        "twitter_description": "Twitter Description",
        "twitter_image_url": "https://example.com/twitter.jpg"
      },
      "category": {
        "id": 1,
        "name": "News",
        "slug": "news"
      },
      "tags": [
        {"id": 1, "name": "Tag1", "slug": "tag1"},
        {"id": 2, "name": "Tag2", "slug": "tag2"}
      ],
      "author": {
        "id": 1,
        "name": "Admin User",
        "email": "admin@example.com"
      }
    }
  }
}
```

**Response (403):** Insufficient permissions

**Response (422):** Validation errors

---

#### PUT/PATCH `/api/v1/admin/posts/{post}`

Update an existing post.

**Auth:** Required  
**Permission:** `super-admin` \| `admin` \| `posts.manage`

**Parameters:**
- `post` (path, integer): Post ID

**Request:** (all fields optional)
```json
{
  "title": "Updated Title",
  "slug": "updated-slug",
  "status": "published",
  "excerpt": "Updated excerpt",
  "content": "Updated content...",
  "category_id": 2,
  "tag_ids": [4, 5],
  "published_at": "2024-06-20T10:00:00Z",
  "featured_image_url": "https://example.com/new-image.jpg",
  "reading_time_minutes": 7,
  "seo_title": "Updated SEO Title",
  "is_noindex": true
}
```

**Response (200):**
```json
{
  "message": "Post updated successfully.",
  "data": {
    "post": { ... }
  }
}
```

**Response (403):** Insufficient permissions

**Response (404):** Post not found

**Response (422):** Validation errors

---

#### POST `/api/v1/admin/pages`

Create a new page.

**Auth:** Required  
**Permission:** `super-admin` \| `admin` \| `pages.manage`

**Request:**
```json
{
  "template": "default",
  "title": "About Us",
  "slug": "about-us",
  "status": "published",
  "content": "Page content...",
  "extras": {},
  "published_at": "2024-06-15T10:00:00Z",
  "seo_title": "About Us - Company Name",
  "seo_description": "Learn about our company",
  "seo_keywords": "about, company",
  "canonical_url": "https://example.com/about",
  "og_title": "About Us",
  "og_description": "About our company",
  "og_image_url": "https://example.com/og.jpg",
  "is_noindex": false,
  "is_nofollow": false,
  "schema_markup": {}
}
```

**Response (201):**
```json
{
  "message": "Page created successfully.",
  "data": {
    "page": {
      "id": 1,
      "template": "default",
      "title": "About Us",
      "slug": "about-us",
      "status": "published",
      "content": "Page content...",
      "published_at": "2024-06-15T10:00:00.000Z",
      "extras": {},
      "seo": {
        "title": "About Us - Company Name",
        "description": "Learn about our company",
        "keywords": "about, company",
        "canonical_url": "https://example.com/about",
        "is_noindex": false,
        "is_nofollow": false,
        "schema_markup": {}
      },
      "social": {
        "og_title": "About Us",
        "og_description": "About our company",
        "og_image_url": "https://example.com/og.jpg",
      },
      "revision_count": 1,
      "author": {
        "id": 1,
        "name": "Admin User",
        "email": "admin@example.com"
      }
    }
  }
}
```

**Response (403):** Insufficient permissions

**Response (422):** Validation errors

---

#### PUT/PATCH `/api/v1/admin/pages/{page}`

Update an existing page.

**Auth:** Required  
**Permission:** `super-admin` \| `admin` \| `pages.manage`

**Parameters:**
- `page` (path, integer): Page ID

**Request:** (all fields optional)
```json
{
  "template": "landing",
  "title": "Updated About Us",
  "slug": "about-us-updated",
  "status": "draft",
  "content": "Updated content...",
  "seo_title": "Updated SEO Title",
  "is_noindex": true
}
```

**Response (200):**
```json
{
  "message": "Page updated successfully.",
  "data": {
    "page": { ... }
  }
}
```

**Response (403):** Insufficient permissions

**Response (404):** Page not found

**Response (422):** Validation errors

---

### Documentation

#### GET `/api/v1/docs/openapi`

Get OpenAPI specification in YAML format.

**Response (200):** YAML file content

---

## Legacy API Endpoints

### GET `/api/get-sites`

Get all non-parking sites (legacy format).

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "sites": [
      {
        "id": 1,
        "name": "Terminal 5",
        "slug": "terminal-5",
        "has_parking": false,
        "closedDates": ["2024-12-25"]
      }
    ]
  }
}
```

---

### GET `/api/get-parking-site`

Get parking site (legacy format).

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "parking_site": {
      "id": 2,
      "name": "Parking Site",
      "has_parking": true,
      "closedDates": []
    }
  }
}
```

---

### POST `/api/get-site-products`

Get products for a site (legacy format).

**Request:**
```json
{
  "id": 1
}
```

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "site_products": [
      {
        "id": 1,
        "site_id": 1,
        "product_id": 1,
        "price": 45.0,
        "product": {...}
      }
    ]
  }
}
```

---

### POST `/api/get-calculation`

Calculate order totals (legacy format).

**Request:**
```json
{
  "site_product": 1,
  "entry_date": "2024-06-15",
  "entry_time": "10:00",
  "exit_date": "2024-06-16",
  "exit_time": "10:00",
  "coupon_code": "SAVE10"
}
```

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "calculation": {
      "discountValid": true,
      "discountText": "Discount: SAVE10",
      "discountValue": 4.5,
      "discountValueText": "-4.50",
      "service": "Heathrow T5 : Parking and Mini Valet",
      "parkingNumDays": 1,
      "amountValet": 45.0,
      "amountParking": 20.0,
      "concierge": 5.0,
      "total": 65.5
    }
  }
}
```

---

### POST `/api/save-order`

Create order (legacy format).

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+44 7700 900000",
  "instructions": "Handle with care",
  "site_product": 1,
  "payment_method": "paypal",
  "parking": true,
  "voucher": false,
  "entry_date": "2024-06-15",
  "entry_time": "10:00",
  "exit_date": "2024-06-16",
  "exit_time": "10:00",
  "coupon_code": "SAVE10",
  "vehicle": "BMW",
  "registration": "AB12 CDE",
  "colour": "Black",
  "flight_out": "BA123",
  "flight_in": "BA456",
  "voucher_message": "",
  "recipient_email": "",
  "recipient_name": ""
}
```

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "id": 123,
    "name": "John Doe",
    "email": "john@example.com",
    ...
  }
}
```

**Response (403):** Voucher message contains URL

---

### POST `/api/validate-paypal-payment`

Validate PayPal payment (legacy format).

**Request:**
```json
{
  "order_id": 123,
  "paypal_payment_id": "abc123"
}
```

**Response (200):**
```json
{
  "status": "200",
  "data": {
    "authorized": true
  }
}
```

---

## HTTP Status Codes

| Code | Description | When Used |
|------|-------------|-----------|
| 200 | OK | Successful GET, PUT, PATCH, POST |
| 201 | Created | Successful resource creation |
| 401 | Unauthorized | Invalid credentials |
| 403 | Forbidden | Insufficient permissions / invalid webhook |
| 404 | Not Found | Resource not found or inactive |
| 422 | Unprocessable Entity | Validation errors |

---

## Response Formats

### V1 API Success

```json
{
  "message": "Success message",
  "data": {...}
}
```

### V1 API Error

```json
{
  "message": "Error description",
  "errors": {
    "field_name": ["Error message 1", "Error message 2"]
  }
}
```

### Legacy API Success

```json
{
  "status": "200",
  "data": {...}
}
```

### Legacy API Error

```json
{
  "status": "422",
  "data": {...}
}
```
